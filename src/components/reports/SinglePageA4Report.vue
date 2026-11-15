<template>
  <div class="space-y-4">
    <!-- Action Bar (Hidden on print) -->
    <div class="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-[210mm] mx-auto">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            A4 Precise Layout (1 Halaman Pas)
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-semibold text-slate-700">Tanpa NIP</span>
        </div>
        <p class="text-xs text-slate-500 mt-0.5">
          Seluruh data telah dikompresi agar pas dalam 1 lembar A4 (210mm x 297mm).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button 
          @click="handlePrint" 
          type="button" 
          class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Printer class="w-3.5 h-3.5" /> Cetak / Print
        </button>

        <button 
          @click="handleExportPdf" 
          type="button" 
          class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
        >
          <Download class="w-3.5 h-3.5" /> Unduh File PDF
        </button>
      </div>
    </div>

    <!-- Report Wrapper -->
    <div class="report-wrapper p-4 flex justify-center bg-slate-100 min-h-screen">
      <!-- Kontainer A4 Presisi (210mm x 297mm) -->
      <div 
        id="print-container" 
        class="a4-sheet bg-white text-slate-800 p-8 shadow-md flex flex-col justify-between"
        style="width: 210mm; height: 297mm; max-height: 297mm; box-sizing: border-box; overflow: hidden;"
      >
        <!-- HEADER / KOP SEKOLAH -->
        <div>
          <div class="flex items-center justify-between border-b-2 border-slate-900 pb-3">
            <div class="flex items-center gap-3">
              <img v-if="settings.logo_url" :src="settings.logo_url" alt="Logo" class="w-14 h-14 object-contain" />
              <AppLogo v-else size="lg" />
              <div>
                <h1 class="text-lg font-bold uppercase tracking-wider text-slate-900 leading-tight">{{ settings.nama_sekolah }}</h1>
                <p class="text-xs text-slate-600 mt-0.5">{{ settings.alamat }} • Telp: {{ settings.telepon }}</p>
                <p class="text-[11px] font-medium text-emerald-700 italic">"{{ settings.tagline }}"</p>
              </div>
            </div>
            <div class="text-right">
              <span class="inline-block px-2.5 py-1 bg-slate-100 border border-slate-300 rounded text-[11px] font-bold uppercase tracking-wide">
                Laporan Eksekutif
              </span>
              <p class="text-[11px] text-slate-500 mt-1">Periode: {{ reportPeriod }}</p>
            </div>
          </div>

          <!-- 4 KARTU KPI RINGKAS -->
          <div class="grid grid-cols-4 gap-2.5 my-3.5">
            <div class="p-2 border border-slate-200 rounded-lg bg-slate-50">
              <p class="text-[10px] text-slate-500 font-medium">Serapan SPP</p>
              <p class="text-sm font-bold text-slate-800 mt-0.5">{{ kpi.sppPercentage }}%</p>
              <p class="text-[9px] text-emerald-600 font-semibold">{{ kpi.sppLunasCount }} Siswa Lunas</p>
            </div>
            <div class="p-2 border border-slate-200 rounded-lg bg-slate-50">
              <p class="text-[10px] text-slate-500 font-medium">Iuran Tahunan</p>
              <p class="text-sm font-bold text-slate-800 mt-0.5">Rp {{ formatRupiah(kpi.tahunanTotal) }}</p>
              <p class="text-[9px] text-slate-600">{{ kpi.tahunanCicilanCount }} Termin Masuk</p>
            </div>
            <div class="p-2 border border-slate-200 rounded-lg bg-slate-50">
              <p class="text-[10px] text-slate-500 font-medium">Pipeline PPDB</p>
              <p class="text-sm font-bold text-slate-800 mt-0.5">{{ kpi.ppdbTerdaftar }} / 50</p>
              <p class="text-[9px] text-indigo-600 font-semibold">Sisa {{ 50 - kpi.ppdbTerdaftar }} Kursi</p>
            </div>
            <div class="p-2 border border-slate-200 rounded-lg bg-slate-50">
              <p class="text-[10px] text-slate-500 font-medium">Supervisi & Jurnal</p>
              <p class="text-sm font-bold text-slate-800 mt-0.5">{{ kpi.jurnalCount }} Sesi</p>
              <p class="text-[9px] text-slate-600">Montessori & Sentra</p>
            </div>
          </div>

          <!-- SEKSI 1: REKAP MONITORING KEUANGAN & PPDB -->
          <div class="mb-3.5">
            <h2 class="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-2 border-emerald-600 pl-2 mb-1.5">
              I. Realisasi Finansial & Penerimaan Siswa Baru
            </h2>
            <div class="grid grid-cols-2 gap-3 text-[11px] leading-snug">
              <div class="border border-slate-200 p-2.5 rounded bg-white">
                <span class="font-bold text-slate-700">Penerimaan SPP & Operasional:</span>
                <p class="text-slate-600 mt-0.5">
                  Realisasi kas SPP mencapai <strong>Rp {{ formatRupiah(kpi.sppTotalMasuk) }}</strong> dari target 
                  <strong>Rp {{ formatRupiah(kpi.sppTarget) }}</strong>. Siswa dengan komitmen cicilan terpantau aktif.
                </p>
              </div>
              <div class="border border-slate-200 p-2.5 rounded bg-white">
                <span class="font-bold text-slate-700">Progres PPDB TA 2026/2027:</span>
                <p class="text-slate-600 mt-0.5">
                  Keterisian kuota rombel telah mencapai <strong>{{ ((kpi.ppdbTerdaftar/50)*100).toFixed(0) }}%</strong>. 
                  Tahapan observasi kesiapan mandiri anak Montessori berlangsung on-track.
                </p>
              </div>
            </div>
          </div>

          <!-- SEKSI 2: LOG JURNAL REFLEKSI KEPALA SEKOLAH (MAX 5 BARIS TERPILIH) -->
          <div>
            <h2 class="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-2 border-indigo-600 pl-2 mb-1.5">
              II. Log Supervisi & Keputusan Manajerial
            </h2>
            <table class="w-full text-left border-collapse text-[10.5px]">
              <thead>
                <tr class="border-b border-slate-300 text-slate-500 font-semibold bg-slate-50">
                  <th class="py-1 px-2 w-20">Tanggal</th>
                  <th class="py-1 px-2 w-32">Kategori</th>
                  <th class="py-1 px-2">Temuan & Keputusan Strategis</th>
                  <th class="py-1 px-2 w-36">Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="item in filteredJournals.slice(0, 5)" :key="item.id">
                  <td class="py-1.5 px-2 align-top text-slate-500 whitespace-nowrap">{{ formatDate(item.tanggal) }}</td>
                  <td class="py-1.5 px-2 align-top font-medium text-slate-700">{{ item.kategori }}</td>
                  <td class="py-1.5 px-2 align-top text-slate-700">
                    <strong>{{ item.temuan_lapangan }}:</strong> {{ item.keputusan_tindakan }}
                  </td>
                  <td class="py-1.5 px-2 align-top text-slate-600 italic">{{ item.tindak_lanjut_besok || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- FOOTER PENGESAHAN (HANYA NAMA, TANPA NIP) -->
        <div class="pt-2 border-t border-slate-200 flex justify-between items-end text-[11px]">
          <div class="text-slate-400 text-[10px]">
            Kindera: Kendali Sekolah Tersistem • Digenerate otomatis pada {{ currentFormattedDate }}
          </div>
          <div class="text-center w-52">
            <p class="text-slate-600">Kabupaten Bandung, {{ currentFormattedDate }}</p>
            <p class="font-medium text-slate-700 mt-0.5">Kepala Sekolah,</p>
            
            <div class="h-12 flex items-center justify-center my-0.5">
              <img 
                v-if="settings.ttd_digital_url" 
                :src="settings.ttd_digital_url" 
                alt="Tanda Tangan" 
                class="h-10 object-contain" 
              />
              <div v-else class="h-10 w-32 border-b border-dashed border-slate-300"></div>
            </div>

            <!-- NAMA KEPALA SEKOLAH RESMI TANPA NIP -->
            <p class="font-bold text-slate-900 uppercase underline tracking-wide">{{ settings.nama_kepsek }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Printer, Download } from 'lucide-vue-next';
import AppLogo from '@/components/common/AppLogo.vue';
import { useSettingsStore } from '@/stores/settingsStore';
import { useFinanceStore } from '@/stores/financeStore';
import { usePpdbStore } from '@/stores/ppdbStore';
import { useJournalStore } from '@/stores/journalStore';
import { usePdfExport } from '@/composables/usePdfExport';

const settingsStore = useSettingsStore();
const financeStore = useFinanceStore();
const ppdbStore = usePpdbStore();
const journalStore = useJournalStore();
const { exportToPdf, triggerPrint } = usePdfExport();

const settings = computed(() => settingsStore.settings);

const reportPeriod = computed(() => {
  return `${financeStore.selectedBulan} ${financeStore.selectedTahun}`;
});

const kpi = computed(() => {
  return {
    sppPercentage: financeStore.sppPercentage,
    sppLunasCount: financeStore.sppLunasCount,
    sppTotalMasuk: financeStore.sppList
      .filter(s => s.bulan.toLowerCase() === financeStore.selectedBulan.toLowerCase())
      .reduce((acc, s) => acc + Number(s.nominal || 0), 0),
    sppTarget: financeStore.targetSppBulanIni,
    tahunanTotal: financeStore.totalTahunanMasuk,
    tahunanCicilanCount: financeStore.terminList.length,
    ppdbTerdaftar: ppdbStore.terdaftarCount,
    jurnalCount: journalStore.journals.length
  };
});

const filteredJournals = computed(() => journalStore.journals);

const currentFormattedDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date());

function formatRupiah(val: number) {
  return (val || 0).toLocaleString('id-ID');
}

function formatDate(d: string) {
  if (!d) return '-';
  const date = new Date(d);
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

function handlePrint() {
  triggerPrint();
}

async function handleExportPdf() {
  const filename = `Laporan_Eksekutif_Kindera_${financeStore.selectedBulan}_${financeStore.selectedTahun}.pdf`;
  await exportToPdf('print-container', filename);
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
  .report-wrapper {
    padding: 0 !important;
    background: white !important;
  }
  .a4-sheet {
    box-shadow: none !important;
    border: none !important;
    page-break-after: avoid !important;
    page-break-inside: avoid !important;
    margin: 0 auto !important;
  }
}
</style>
