<template>
  <div class="space-y-6">
    <!-- Action Header -->
    <div class="no-print bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            Administrasi Cerdas
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-semibold text-slate-600">Generator Surat Resmi</span>
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900 mt-1">Pembuatan Surat Otomatis</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Generate surat keterangan aktif, surat pemberitahuan SPP, dan undangan wali murid dalam 1-klik
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button 
          @click="copyWhatsAppText" 
          type="button" 
          class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
        >
          <Copy class="w-3.5 h-3.5" />
          <span>{{ isCopied ? 'Tersalin!' : 'Salin Teks WA' }}</span>
        </button>

        <button 
          @click="triggerPrint" 
          type="button" 
          class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
        >
          <Printer class="w-3.5 h-3.5" />
          <span>Cetak Surat</span>
        </button>

        <button 
          @click="downloadPdf" 
          type="button" 
          class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        >
          <Download class="w-3.5 h-3.5" />
          <span>Unduh PDF</span>
        </button>
      </div>
    </div>

    <!-- 2 Column Layout: Controls & Live Preview -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Controls Panel (Left Col) -->
      <div class="no-print lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-100 flex items-center gap-2">
          <FileText class="w-4 h-4 text-emerald-600" />
          Parameter Dokumen
        </h3>

        <!-- Jenis Surat -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Surat</label>
          <select 
            v-model="selectedJenis" 
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
          >
            <option value="keterangan_aktif">Surat Keterangan Siswa Aktif</option>
            <option value="pemberitahuan_spp">Surat Pemberitahuan SPP</option>
            <option value="undangan_ortu">Surat Undangan Pertemuan Wali Murid</option>
            <option value="penerimaan_ppdb">Surat Keterangan Diterima (PPDB)</option>
          </select>
        </div>

        <!-- Pilih Siswa -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Peserta Didik</label>
          <select 
            v-model="selectedStudentId" 
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option v-for="s in studentStore.students" :key="s.id" :value="s.id">
              {{ s.nama_lengkap }} ({{ s.kelas }})
            </option>
          </select>
        </div>

        <!-- Nomor Surat -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat</label>
          <input 
            v-model="nomorSurat" 
            type="text" 
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono" 
          />
        </div>

        <!-- Tanggal Surat -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Surat</label>
          <input 
            v-model="tanggalSurat" 
            type="date" 
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
          />
        </div>

        <!-- Keperluan / Catatan Khusus -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan / Keterangan Tambahan</label>
          <textarea 
            v-model="keperluanText" 
            rows="3" 
            placeholder="Contoh: Pengajuan tunjangan keluarga instansi tempat kerja orang tua..."
            class="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          ></textarea>
        </div>

        <div class="pt-2 text-[11px] text-slate-400">
          ✓ Format otomatis mengadopsi identitas sekolah dan tanda tangan resmi Bu Siti Asiyah, S.Pd.
        </div>
      </div>

      <!-- Live Printable Preview (Right Col) -->
      <div class="lg:col-span-8 flex justify-center bg-slate-200/50 p-4 sm:p-6 rounded-2xl overflow-x-auto">
        <!-- Sheet A4 Presisi -->
        <div 
          id="surat-container" 
          class="bg-white text-slate-800 p-10 sm:p-12 shadow-xl border border-slate-300 flex flex-col justify-between"
          style="width: 210mm; min-height: 297mm; max-height: 297mm; box-sizing: border-box; overflow: hidden;"
        >
          <!-- Kop Surat Resmi -->
          <div>
            <div class="flex items-center gap-4 border-b-4 border-double border-slate-900 pb-3">
              <AppLogo size="xl" />
              <div class="flex-1 text-center pr-6">
                <h1 class="text-base sm:text-lg font-black uppercase tracking-wider text-slate-900">
                  {{ settingsStore.settings.nama_sekolah }}
                </h1>
                <p class="text-xs text-slate-700 mt-0.5 leading-snug">
                  {{ settingsStore.settings.alamat }}
                </p>
                <p class="text-[11px] text-slate-600">
                  Telepon: {{ settingsStore.settings.telepon }} • WhatsApp: 0812-2345-6789
                </p>
                <p class="text-[11px] font-semibold text-emerald-800 italic mt-0.5">
                  "{{ settingsStore.settings.tagline }}"
                </p>
              </div>
            </div>

            <!-- Judul & Nomor Surat -->
            <div class="text-center my-6">
              <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 underline underline-offset-4">
                {{ getJudulSurat() }}
              </h2>
              <p class="text-xs text-slate-600 font-mono mt-1">Nomor: {{ nomorSurat }}</p>
            </div>

            <!-- Isi Surat -->
            <div class="space-y-4 text-xs text-slate-800 leading-relaxed text-justify">
              <p>
                Yang bertanda tangan di bawah ini, Kepala Sekolah <strong>{{ settingsStore.settings.nama_sekolah }}</strong>, menerangkan dengan sesungguhnya bahwa:
              </p>

              <!-- Biodata Murid Box -->
              <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 text-xs my-2">
                <div class="grid grid-cols-12 gap-2">
                  <span class="col-span-4 font-semibold text-slate-600">Nama Peserta Didik</span>
                  <span class="col-span-8 font-bold text-slate-900">: {{ currentStudent?.nama_lengkap }}</span>
                </div>
                <div class="grid grid-cols-12 gap-2">
                  <span class="col-span-4 font-semibold text-slate-600">Nomor Induk Siswa (NIS)</span>
                  <span class="col-span-8 font-mono text-slate-900">: {{ currentStudent?.nis }}</span>
                </div>
                <div class="grid grid-cols-12 gap-2">
                  <span class="col-span-4 font-semibold text-slate-600">Rombongan Belajar / Kelas</span>
                  <span class="col-span-8 font-semibold text-emerald-800">: {{ currentStudent?.kelas }}</span>
                </div>
                <div class="grid grid-cols-12 gap-2">
                  <span class="col-span-4 font-semibold text-slate-600">Nama Orang Tua / Wali</span>
                  <span class="col-span-8 text-slate-900">: {{ currentStudent?.nama_wali || '-' }}</span>
                </div>
              </div>

              <!-- Narasi Surat Berdasarkan Jenis -->
              <div v-if="selectedJenis === 'keterangan_aktif'" class="space-y-2">
                <p>
                  Adalah benar yang bersangkutan tercatat aktif sebagai peserta didik di <strong>{{ settingsStore.settings.nama_sekolah }}</strong> pada Tahun Ajaran 2026/2027 dan mengikuti seluruh program pembiasaan mandiri Montessori dengan baik.
                </p>
                <p>
                  Surat keterangan ini diberikan kepada yang bersangkutan untuk keperluan: <strong>{{ keperluanText || 'Kelengkapan administrasi dan verifikasi berkas keluarga' }}</strong>.
                </p>
              </div>

              <div v-else-if="selectedJenis === 'pemberitahuan_spp'" class="space-y-2">
                <p>
                  Bersama surat ini kami menginformasikan mengenai rekapitulasi iuran pendidikan bulanan (SPP) ananda untuk periode berjalan. Kami mengucapkan terima kasih atas dukungan dan kepercayaan Ayah/Bunda dalam menumbuhkan fitrah ananda bersama kami.
                </p>
                <p>
                  {{ keperluanText || 'Mohon kesediaannya untuk melakukan penyelesaian kewajiban administrasi sebelum tanggal 10 setiap bulannya demi kelancaran operasional dan sarana Montessori.' }}
                </p>
              </div>

              <div v-else-if="selectedJenis === 'undangan_ortu'" class="space-y-2">
                <p>
                  Dengan hormat kami mengundang Ayah/Bunda orang tua/wali dari ananda untuk hadir pada agenda pertemuan evaluasi perkembangan dan parenting class Montessori yang akan diselenggarakan di lingkungan sekolah.
                </p>
                <p>
                  {{ keperluanText || 'Agenda: Refleksi tahapan sensori motorik, practical life, dan stimulasi bahasa ananda di rumah dan di sekolah.' }}
                </p>
              </div>

              <div v-else-if="selectedJenis === 'penerimaan_ppdb'" class="space-y-2">
                <p>
                  Berdasarkan hasil observasi kesiapan mandiri anak dan sesi interview orang tua murid pada Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027, dengan penuh rasa syukur kami menyatakan bahwa ananda:
                </p>
                <p class="font-bold text-center text-emerald-800 py-1 uppercase tracking-wide">
                  DITERIMA SEBAGAI PESERTA DIDIK BARU
                </p>
                <p>
                  {{ keperluanText || 'Selamat bergabung dalam keluarga besar TK Khoirur Rooziqiin Montessori. Tahap selanjutnya adalah penyelesaian administrasi daftar ulang sesuai panduan yang tertera.' }}
                </p>
              </div>

              <p>
                Demikian surat ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.
              </p>
            </div>
          </div>

          <!-- Tanda Tangan Pengesahan Kepala Sekolah (TANPA NIP) -->
          <div class="pt-6 flex justify-end text-xs">
            <div class="text-center w-60">
              <p class="text-slate-700">Kabupaten Bandung Barat, {{ formattedTanggalSurat }}</p>
              <p class="font-semibold text-slate-800 mt-1">Kepala Sekolah,</p>

              <!-- Digital Signature or Line -->
              <div class="h-16 flex items-center justify-center my-1">
                <img 
                  v-if="settingsStore.settings.ttd_digital_url" 
                  :src="settingsStore.settings.ttd_digital_url" 
                  alt="Tanda Tangan" 
                  class="h-14 object-contain" 
                />
                <div v-else class="h-14 w-36 border-b border-dashed border-slate-300"></div>
              </div>

              <!-- Nama Kepala Sekolah Resmi (Tanpa NIP) -->
              <p class="font-bold text-slate-900 uppercase underline tracking-wider">
                {{ settingsStore.settings.nama_kepsek }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { FileText, Printer, Download, Copy } from 'lucide-vue-next';
import { useSettingsStore } from '@/stores/settingsStore';
import { useStudentStore } from '@/stores/studentStore';
import { usePdfExport } from '@/composables/usePdfExport';
import AppLogo from '@/components/common/AppLogo.vue';

const settingsStore = useSettingsStore();
const studentStore = useStudentStore();
const { exportToPdf, triggerPrint } = usePdfExport();

const selectedJenis = ref<'keterangan_aktif' | 'pemberitahuan_spp' | 'undangan_ortu' | 'penerimaan_ppdb'>('keterangan_aktif');
const selectedStudentId = ref<string>('');
const nomorSurat = ref('042/TK-KM/KET/XI/2026');
const tanggalSurat = ref(new Date().toISOString().split('T')[0]);
const keperluanText = ref('Keperluan pengurusan tunjangan keluarga pada instansi orang tua');
const isCopied = ref(false);

watch(() => studentStore.students, (list) => {
  if (list.length > 0 && !selectedStudentId.value) {
    selectedStudentId.value = list[0].id;
  }
}, { immediate: true });

watch(selectedJenis, (jenis) => {
  const currentMonthRoman = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][new Date().getMonth()];
  switch (jenis) {
    case 'keterangan_aktif':
      nomorSurat.value = `042/TK-KM/KET/${currentMonthRoman}/2026`;
      keperluanText.value = 'Keperluan pengurusan tunjangan keluarga pada instansi orang tua';
      break;
    case 'pemberitahuan_spp':
      nomorSurat.value = `018/TK-KM/SPP/${currentMonthRoman}/2026`;
      keperluanText.value = 'Penyelesaian administrasi SPP bulan berjalan sebelum tanggal 10';
      break;
    case 'undangan_ortu':
      nomorSurat.value = `029/TK-KM/UND/${currentMonthRoman}/2026`;
      keperluanText.value = 'Pertemuan evaluasi tahapan kemandirian anak dan kelas parenting';
      break;
    case 'penerimaan_ppdb':
      nomorSurat.value = `077/TK-KM/PPDB/${currentMonthRoman}/2026`;
      keperluanText.value = 'Konfirmasi kelulusan observasi dan instruksi daftar ulang TA 2026/2027';
      break;
  }
});

const currentStudent = computed(() => {
  return studentStore.students.find(s => s.id === selectedStudentId.value) || studentStore.students[0];
});

const formattedTanggalSurat = computed(() => {
  if (!tanggalSurat.value) return '';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(tanggalSurat.value));
});

function getJudulSurat() {
  switch (selectedJenis.value) {
    case 'keterangan_aktif': return 'SURAT KETERANGAN SISWA AKTIF';
    case 'pemberitahuan_spp': return 'SURAT PEMBERITAHUAN IURAN PENDIDIKAN';
    case 'undangan_ortu': return 'SURAT UNDANGAN PERTEMUAN WALI MURID';
    case 'penerimaan_ppdb': return 'SURAT KETERANGAN PENERIMAAN SISWA BARU';
  }
}

async function downloadPdf() {
  const filename = `Surat_${selectedJenis.value}_${currentStudent.value?.nama_panggilan || 'Siswa'}.pdf`;
  await exportToPdf('surat-container', filename);
}

function copyWhatsAppText() {
  const student = currentStudent.value;
  const text = `*${settingsStore.settings.nama_sekolah}*\n` +
    `---------------------------------------\n` +
    `*${getJudulSurat()}*\n` +
    `No: ${nomorSurat.value}\n\n` +
    `Yth. Ayah/Bunda dari ananda *${student?.nama_lengkap}* (${student?.kelas}),\n\n` +
    `Menerangkan bahwa ananda terdaftar aktif di TK Khoirur Rooziqiin Montessori TA 2026/2027.\n` +
    `Catatan: ${keperluanText.value}\n\n` +
    `Kepala Sekolah,\n*${settingsStore.settings.nama_kepsek}*`;

  navigator.clipboard.writeText(text);
  isCopied.value = true;
  setTimeout(() => { isCopied.value = false; }, 2500);
}
</script>

<style scoped>
@media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }
  body, html {
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }
  .no-print {
    display: none !important;
  }
  #surat-container {
    box-shadow: none !important;
    border: none !important;
    margin: 0 auto !important;
    width: 210mm !important;
    height: 297mm !important;
  }
}
</style>
