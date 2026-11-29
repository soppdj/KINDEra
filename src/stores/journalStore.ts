import { defineStore } from 'pinia';
import { ref } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export type JournalKategori = 'Manajerial' | 'Supervisi Guru / Montessori' | 'Kesiswaan' | 'Sarpras & APE';

export interface JurnalHarian {
  id: string;
  tanggal: string;
  kategori: JournalKategori;
  temuan_lapangan: string;
  keputusan_tindakan: string;
  tindak_lanjut_besok: string;
  created_at?: string;
}

const DEFAULT_JOURNALS: JurnalHarian[] = [
  {
    id: 'j-01',
    tanggal: new Date(Date.now() - 3600000 * 24).toISOString().split('T')[0],
    kategori: 'Supervisi Guru / Montessori',
    temuan_lapangan: 'Observasi Sentra Bahasa & Sensori kelas Primary A: Guru perlu memperkuat tahapan Three-Period Lesson pada pengenalan Sandpaper Letters.',
    keputusan_tindakan: 'Memberikan direct briefing dan simulasi demonstrasi 15 menit pasca jam pulang sekolah mengenai intonasi dan pengulangan nama huruf.',
    tindak_lanjut_besok: 'Mengecek kembali implementasi demonstrasi huruf vokal bersama Bu Lilis.'
  },
  {
    id: 'j-02',
    tanggal: new Date(Date.now() - 3600000 * 24 * 2).toISOString().split('T')[0],
    kategori: 'Sarpras & APE',
    temuan_lapangan: 'Aparatus Pink Tower dan Broad Stair mulai aus di bagian sudut kubus terkecil.',
    keputusan_tindakan: 'Mengeluarkan instruksi refinishing pelitur kayu ramah anak non-toxic ke teknisi sarpras akhir pekan ini.',
    tindak_lanjut_besok: 'Memastikan cat vernis water-based bersertifikasi food-grade tiba tepat waktu.'
  },
  {
    id: 'j-03',
    tanggal: new Date(Date.now() - 3600000 * 24 * 4).toISOString().split('T')[0],
    kategori: 'Manajerial',
    temuan_lapangan: 'Kolektibilitas SPP awal bulan berada di angka 85%, perlu reminder santun sebelum tanggal 10.',
    keputusan_tindakan: 'Mengaktifkan broadcast auto-notification dan laporan berkala melalui bot Telegram.',
    tindak_lanjut_besok: 'Evaluasi respon orang tua murid via admin TU.'
  },
  {
    id: 'j-04',
    tanggal: new Date(Date.now() - 3600000 * 24 * 6).toISOString().split('T')[0],
    kategori: 'Kesiswaan',
    temuan_lapangan: 'Ananda Dimas (Primary B) menunjukkan peningkatan fokus luar biasa hingga 45 menit di area Math Beads.',
    keputusan_tindakan: 'Mendokumentasikan foto progres perkembangan dan mengirimkan apresiasi tertulis kepada orang tua.',
    tindak_lanjut_besok: 'Menyiapkan kartu latihan penjumlahan manik desimal lanjutan.'
  }
];

export const useJournalStore = defineStore('journal', () => {
  const journals = ref<JurnalHarian[]>([]);
  const isLoading = ref(false);

  async function loadJournals() {
    const cached = localStorage.getItem('kindera_journals');
    if (cached) {
      journals.value = JSON.parse(cached);
    } else {
      journals.value = [...DEFAULT_JOURNALS];
      saveToCache();
    }

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const { data, error } = await supabase
        .from(getTableName('jurnal_harian'))
        .select('*')
        .order('tanggal', { ascending: false });

      if (data && data.length > 0 && !error) {
        journals.value = data;
        saveToCache();
      }
    } catch (e) {
      console.warn('Fallback to local journals:', e);
    } finally {
      isLoading.value = false;
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_journals', JSON.stringify(journals.value));
  }

  async function addJournal(entry: Omit<JurnalHarian, 'id' | 'created_at'>) {
    const created: JurnalHarian = {
      ...entry,
      id: 'j-' + Date.now(),
      created_at: new Date().toISOString()
    };
    journals.value.unshift(created);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('jurnal_harian')).insert([created]);
      } catch (e) {
        console.error(e);
      }
    }
    return created;
  }

  async function deleteJournal(id: string) {
    journals.value = journals.value.filter(j => j.id !== id);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('jurnal_harian')).delete().eq('id', id);
      } catch (e) {
        console.error(e);
      }
    }
  }

  return {
    journals,
    isLoading,
    loadJournals,
    addJournal,
    deleteJournal
  };
});
