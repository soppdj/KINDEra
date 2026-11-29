<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    @click.self="close"
  >
    <div class="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            SheetJS Importer
          </span>
          <h3 class="text-base font-bold text-slate-900 mt-1">Import Data Siswa Massal</h3>
          <p class="text-xs text-slate-500">Unggah file spreadsheet Excel (.xlsx) atau CSV</p>
        </div>
        <button @click="close" class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Content -->
      <div class="p-6 space-y-4">
        <!-- Instructions & Download Template -->
        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-2">
          <p class="font-semibold text-slate-800">Format kolom spreadsheet yang terbaca otomatis:</p>
          <div class="flex flex-wrap gap-1 font-mono text-[10px]">
            <span class="px-1.5 py-0.5 bg-white border rounded">NIS</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Nama Lengkap</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Nama Panggilan</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Kelas</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Nama Wali</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Kontak Wali</span>
            <span class="px-1.5 py-0.5 bg-white border rounded">Target Iuran Tahunan</span>
          </div>
          <button 
            @click="downloadSampleTemplate" 
            type="button" 
            class="mt-1 text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-1 underline text-[11px]"
          >
            <Download class="w-3.5 h-3.5" /> Unduh Contoh File Excel (.xlsx)
          </button>
        </div>

        <!-- Upload Zone -->
        <div 
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
          class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors"
          :class="[
            isDragging ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-300 hover:border-slate-400 bg-slate-50/30'
          ]"
          @click="triggerFileInput"
        >
          <input 
            ref="fileInputRef" 
            type="file" 
            accept=".xlsx, .xls, .csv" 
            class="hidden" 
            @change="handleFileChange" 
          />
          <FileSpreadsheet class="w-10 h-10 mx-auto text-emerald-600 mb-2" />
          <p class="text-xs font-bold text-slate-800">Tarik dan letakkan berkas Excel / CSV di sini</p>
          <p class="text-[11px] text-slate-400 mt-1">atau klik untuk memilih file dari komputer</p>
        </div>

        <!-- Processing status -->
        <div v-if="statusMsg" class="p-3 rounded-lg text-xs" :class="isSuccess ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'">
          {{ statusMsg }}
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
        <button 
          @click="close" 
          type="button"
          class="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
        >
          Tutup
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import * as XLSX from 'xlsx';
import { X, Download, FileSpreadsheet } from 'lucide-vue-next';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';
import { useStudentStore } from '@/stores/studentStore';
import { useFinanceStore } from '@/stores/financeStore';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'import-completed'): void;
}>();

const studentStore = useStudentStore();
const financeStore = useFinanceStore();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const isDragging = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);
const statusMsg = ref('');
const isSuccess = ref(true);

function close() {
  isOpen.value = false;
  statusMsg.value = '';
}

function triggerFileInput() {
  fileInputRef.value?.click();
}

function handleDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) processExcelFile(file);
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) processExcelFile(file);
}

async function processExcelFile(file: File) {
  try {
    statusMsg.value = 'Membaca dan memproses spreadsheet...';
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheetName = workbook.SheetNames[0];
    const rows: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows || rows.length === 0) {
      isSuccess.value = false;
      statusMsg.value = 'File spreadsheet kosong atau tidak valid.';
      return;
    }

    let importedCount = 0;

    for (const row of rows) {
      const namaLengkap = row['Nama Lengkap'] || row['nama_lengkap'];
      if (!namaLengkap) continue;

      const nis = String(row['NIS'] || row['nis'] || `2026${String(Date.now()).slice(-4)}`);
      const namaPanggilan = row['Nama Panggilan'] || row['nama_panggilan'] || namaLengkap.split(' ')[0];
      const kelas = row['Kelas'] || row['kelas'] || 'Primary A';
      const namaWali = row['Nama Wali'] || row['nama_wali'] || '';
      const kontakWali = String(row['Kontak Wali'] || row['kontak_wali'] || '');
      const targetTahunan = parseFloat(row['Target Iuran Tahunan'] || row['target_iuran_tahunan'] || '0');

      if (!isDemoMode) {
        console.log('Starting Supabase bulk import...');
        const tableName = getTableName('siswa');
        const posTableName = getTableName('iuran_tahunan_pos');
        
        const { data: siswaData, error: errSiswa } = await supabase.from(tableName).insert({
          nis: nis,
          nama_lengkap: namaLengkap,
          nama_panggilan: namaPanggilan,
          kelas: kelas,
          nama_wali: namaWali,
          kontak_wali: kontakWali
        }).select('id').single();

        if (errSiswa) {
          console.error(`Error inserting student to ${tableName}:`, errSiswa);
          throw new Error(`Gagal insert siswa ${namaLengkap}: ${errSiswa.message}`);
        }

        if (siswaData && targetTahunan > 0) {
          const { error: errPos } = await supabase.from(posTableName).insert({
            siswa_id: siswaData.id,
            nama_pos: 'DSP & Sarana Montessori',
            tahun_ajaran: '2026/2027',
            target_nominal: targetTahunan
          });
          if (errPos) console.error(`Error inserting pos to ${posTableName}:`, errPos);
        }
      } else {
        // Demo store fallback
        const newId = 's-' + Date.now() + Math.random().toString(36).substring(2, 6);
        studentStore.students.push({
          id: newId,
          nis,
          nama_lengkap: namaLengkap,
          nama_panggilan: namaPanggilan,
          kelas,
          nama_wali: namaWali,
          kontak_wali: kontakWali,
          status: 'aktif'
        });

        if (targetTahunan > 0) {
          financeStore.posList.push({
            id: 'pos-' + Date.now(),
            siswa_id: newId,
            nama_pos: 'DSP & Sarana Montessori',
            tahun_ajaran: '2026/2027',
            target_nominal: targetTahunan
          });
        }
      }

      importedCount++;
    }

    // Refresh stores
    await studentStore.loadStudents();
    await financeStore.loadFinanceData();

    isSuccess.value = true;
    statusMsg.value = `Berhasil mengimpor ${importedCount} siswa ke dalam sistem Kindera!`;
    emit('import-completed');
  } catch (err: any) {
    isSuccess.value = false;
    statusMsg.value = `Gagal memproses file: ${err.message}`;
  }
}

function downloadSampleTemplate() {
  const sampleData = [
    {
      'NIS': '20260110',
      'Nama Lengkap': 'Fayyadh Rayyan Pratama',
      'Nama Panggilan': 'Fayyadh',
      'Kelas': 'Primary A',
      'Nama Wali': 'Hendra Pratama',
      'Kontak Wali': '081234567890',
      'Target Iuran Tahunan': 6000000
    },
    {
      'NIS': '20260111',
      'Nama Lengkap': 'Khaira Sabrina Azzahra',
      'Nama Panggilan': 'Khaira',
      'Kelas': 'Calistung',
      'Nama Wali': 'Dedi Mulyadi',
      'Kontak Wali': '085711223344',
      'Target Iuran Tahunan': 5500000
    }
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Siswa');
  XLSX.writeFile(wb, 'Template_Import_Siswa_Kindera.xlsx');
}
</script>
