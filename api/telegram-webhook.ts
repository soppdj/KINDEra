import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ALLOWED_CHAT_ID = process.env.ALLOWED_HEADMASTER_CHAT_ID || '';
const TABLE_PREFIX = process.env.VITE_TABLE_PREFIX || process.env.TABLE_PREFIX || 'kindera_';

function getTableName(name: string) {
  return `${TABLE_PREFIX}${name}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const { message } = req.body || {};
  if (!message || String(message.chat?.id) !== ALLOWED_CHAT_ID) {
    return res.status(200).send('Unauthorized or empty');
  }

  const rawText = message.caption || message.text || '';
  const photo = message.photo ? message.photo[message.photo.length - 1] : null;

  try {
    // Parser fleksibel: memisahkan kata dengan koma (,), titik dua (:), atau spasi
    const tokens = rawText.split(/[,:\s]+/).filter(Boolean);

    if (tokens.length < 4) {
      await sendReply(message.chat.id, 
        'Format belum sesuai. Contoh format:\n' +
        '• SPP: `spp, rayyan, juli, 350000`\n' +
        '• Tahunan: `tahunan, dimas, 2, 500000`'
      );
      return res.status(200).send('OK');
    }

    const [cmd, namaKeyword, param2, param3] = tokens;
    const nominal = parseInt(param3.replace(/[^0-9]/g, ''), 10);

    // Fuzzy match: cari berdasarkan nama panggilan atau nama lengkap
    const { data: students } = await supabase
      .from(getTableName('siswa'))
      .select('id, nama_lengkap, nama_panggilan, kelas')
      .or(`nama_panggilan.ilike.%${namaKeyword}%,nama_lengkap.ilike.%${namaKeyword}%`)
      .limit(1);

    if (!students || students.length === 0) {
      await sendReply(message.chat.id, `Siswa dengan nama "${namaKeyword}" tidak ditemukan.`);
      return res.status(200).send('OK');
    }

    const targetSiswa = students[0];
    let buktiUrl: string | null = null;

    if (photo) {
      buktiUrl = await saveTelegramPhoto(photo.file_id, targetSiswa.nama_panggilan);
    }

    // 1. Cabang Input SPP
    if (cmd.toLowerCase().includes('spp')) {
      await supabase.from(getTableName('iuran_bulanan')).insert({
        siswa_id: targetSiswa.id,
        bulan: param2,
        tahun: new Date().getFullYear(),
        nominal: nominal,
        bukti_bayar_url: buktiUrl,
        metode_input: 'telegram'
      });

      await sendReply(message.chat.id,
        `✅ *SPP Berhasil Dicatat*\n\n` +
        `*Nama:* ${targetSiswa.nama_lengkap} (${targetSiswa.kelas})\n` +
        `*Bulan:* ${param2}\n` +
        `*Nominal:* Rp ${nominal.toLocaleString('id-ID')}\n` +
        `*Bukti:* ${buktiUrl ? 'Tersimpan di Cloud' : 'Tanpa Bukti Foto'}`
      );
    } 
    // 2. Cabang Input Iuran Tahunan
    else if (cmd.toLowerCase().includes('tahunan')) {
      const terminKe = parseInt(param2.replace(/[^0-9]/g, ''), 10) || 1;

      const { data: pos } = await supabase
        .from(getTableName('iuran_tahunan_pos'))
        .select('id, target_nominal')
        .eq('siswa_id', targetSiswa.id)
        .limit(1)
        .single();

      if (!pos) {
        await sendReply(message.chat.id, `Target pos iuran tahunan ${targetSiswa.nama_lengkap} belum diset di web.`);
        return res.status(200).send('OK');
      }

      await supabase.from(getTableName('iuran_tahunan_termin')).insert({
        pos_id: pos.id,
        termin_ke: terminKe,
        nominal: nominal,
        bukti_bayar_url: buktiUrl
      });

      const { data: allTermin } = await supabase
        .from(getTableName('iuran_tahunan_termin'))
        .select('nominal')
        .eq('pos_id', pos.id);

      const totalMasuk = allTermin?.reduce((acc: number, c: { nominal: number | string }) => acc + Number(c.nominal), 0) || 0;
      const persentase = ((totalMasuk / pos.target_nominal) * 100).toFixed(1);
      const sisa = pos.target_nominal - totalMasuk;

      await sendReply(message.chat.id,
        `💳 *Cicilan Tahunan Dicatat*\n\n` +
        `*Nama:* ${targetSiswa.nama_lengkap} (${targetSiswa.kelas})\n` +
        `*Termin Ke:* ${terminKe}\n` +
        `*Nominal Masuk:* Rp ${nominal.toLocaleString('id-ID')}\n` +
        `*Total Terbayar:* Rp ${totalMasuk.toLocaleString('id-ID')} / Rp ${pos.target_nominal.toLocaleString('id-ID')} (*${persentase}%*)\n` +
        `*Sisa Tagihan:* Rp ${sisa.toLocaleString('id-ID')}`
      );
    }

    return res.status(200).send('OK');
  } catch (err: any) {
    if (message.chat?.id) {
      await sendReply(message.chat.id, `Gagal memproses data: ${err.message}`);
    }
    return res.status(200).send('OK');
  }
}

async function saveTelegramPhoto(fileId: string, prefix: string): Promise<string> {
  const getFile = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${fileId}`);
  const fData = await getFile.json();
  const resDown = await fetch(`https://api.telegram.org/file/bot${BOT_TOKEN}/${fData.result.file_path}`);
  const buffer = await resDown.arrayBuffer();

  const fileName = `receipt_${prefix}_${Date.now()}.jpg`;
  await supabase.storage.from('receipts').upload(fileName, buffer, { contentType: 'image/jpeg' });
  const { data } = supabase.storage.from('receipts').getPublicUrl(fileName);
  return data.publicUrl;
}

async function sendReply(chatId: string | number, text: string) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' })
  });
}
