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
            <Download class="w-3.5 h-3.5" /> Unduh Template Excel (.xlsx)
          </button>
        </div>

        <!-- Replace Option -->
        <label class="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer hover:bg-slate-50 transition-colors">
          <input 
            v-model="replaceExisting" 
            type="checkbox" 
            class="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          <div class="text-xs">
            <span class="font-semibold text-slate-800 block">Ganti seluruh data siswa sebelumnya</span>
            <span class="text-[11px] text-slate-500">Hapus data siswa yang lama lalu muat hanya siswa dari file ini agar tidak terjadi duplikasi.</span>
          </div>
        </label>

        <!-- Upload Zone -->
        <div 
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
          class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors"
          :class="[
            isImporting ? 'opacity-60 pointer-events-none border-emerald-400 bg-emerald-50/30' :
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
          <p class="text-xs font-bold text-slate-800">
            {{ isImporting ? 'Sedang mengimpor data siswa...' : 'Tarik dan letakkan berkas Excel / CSV di sini' }}
          </p>
          <p class="text-[11px] text-slate-400 mt-1">atau klik untuk memilih file dari komputer</p>
        </div>

        <!-- Processing status -->
        <div v-if="statusMsg" class="p-3 rounded-lg text-xs whitespace-pre-line" :class="isSuccess ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'">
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
import { useStudentStore, type NewSiswaPayload } from '@/stores/studentStore';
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
const isImporting = ref(false);
const replaceExisting = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);
const statusMsg = ref('');
const isSuccess = ref(true);

function close() {
  isOpen.value = false;
  statusMsg.value = '';
}

function triggerFileInput() {
  if (isImporting.value) return;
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
  target.value = '';
}

function normalizeRow(rawRow: Record<string, any>): Record<string, any> {
  const normalized: Record<string, any> = {};
  for (const [key, value] of Object.entries(rawRow)) {
    const cleanKey = key.trim().toLowerCase().replace(/[_\s]+/g, ' ');
    normalized[cleanKey] = value;
  }
  return normalized;
}

function pickField(row: Record<string, any>, aliases: string[]): string {
  for (const alias of aliases) {
    const val = row[alias];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

function cleanZeroOrEmpty(val: string): string {
  const trimmed = val.trim();
  if (!trimmed || trimmed === '0' || trimmed === '-') return '';
  return trimmed;
}

function deriveNickname(fullName: string, explicitNick: string): string {
  if (explicitNick) return explicitNick;
  const parts = fullName.trim().split(/\s+/);
  if (parts.length > 1 && /^(muhammad|mohammad|muh|ahmad)$/i.test(parts[0])) {
    return parts[1];
  }
  return parts[0] || fullName;
}

async function readSpreadsheetRows(file: File): Promise<Record<string, any>[]> {
  const isCsv = file.name.toLowerCase().endsWith('.csv');
  let workbook: XLSX.WorkBook;

  if (isCsv) {
    let text = await file.text();
    text = text.replace(/^\uFEFF/, '');
    const firstLine = text.split(/\r?\n/)[0] || '';
    const delimiter = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
    workbook = XLSX.read(text, { type: 'string', FS: delimiter, raw: true });
  } else {
    const data = await file.arrayBuffer();
    workbook = XLSX.read(data, { type: 'array' });
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];
  return XLSX.utils.sheet_to_json<Record<string, any>>(workbook.Sheets[sheetName], { defval: '' });
}

async function processExcelFile(file: File) {
  isImporting.value = true;
  isSuccess.value = true;
  statusMsg.value = 'Membaca dan memproses spreadsheet...';

  try {
    const rawRows = await readSpreadsheetRows(file);

    if (!rawRows || rawRows.length === 0) {
      isSuccess.value = false;
      statusMsg.value = 'File spreadsheet kosong atau tidak memiliki baris data.';
      return;
    }

    const usedNis = new Set(
      replaceExisting.value
        ? []
        : studentStore.students.map(s => (s.nis || '').trim()).filter(n => n && n !== '0')
    );

    const payloads: NewSiswaPayload[] = [];
    const targetNominals: number[] = [];

    for (const rawRow of rawRows) {
      const row = normalizeRow(rawRow);
      const namaLengkap = pickField(row, ['nama lengkap', 'nama siswa', 'nama']);
      if (!namaLengkap) continue;

      const rawNis = cleanZeroOrEmpty(pickField(row, ['nis']));
      let nisValue: string | null = null;
      if (rawNis && !usedNis.has(rawNis)) {
        nisValue = rawNis;
        usedNis.add(rawNis);
      }

      const explicitNick = pickField(row, ['nama panggilan', 'panggilan']);
      const namaPanggilan = deriveNickname(namaLengkap, explicitNick);
      const kelas = pickField(row, ['kelas']) || 'Primary A';
      const namaWali = cleanZeroOrEmpty(pickField(row, ['nama wali', 'nama orang tua', 'wali']));
      const kontakWali = cleanZeroOrEmpty(pickField(row, ['kontak wali', 'kontak whatsapp', 'whatsapp', 'no wa']));
      const catatan = pickField(row, ['catatan khusus', 'catatan']);

      const targetStr = pickField(row, ['target iuran tahunan', 'target tahunan']).replace(/[^0-9.]/g, '');
      const targetTahunan = targetStr ? parseFloat(targetStr) : 0;

      payloads.push({
        nis: nisValue,
        nama_lengkap: namaLengkap,
        nama_panggilan: namaPanggilan,
        kelas,
        nama_wali: namaWali,
        kontak_wali: kontakWali,
        status: 'aktif',
        catatan_khusus: catatan
      });
      targetNominals.push(targetTahunan);
    }

    if (payloads.length === 0) {
      isSuccess.value = false;
      statusMsg.value = 'Tidak ditemukan kolom "Nama Lengkap" yang valid pada file.';
      return;
    }

    const insertedStudents = await studentStore.bulkAddStudents(payloads, replaceExisting.value);

    const posPayloads: {
      siswa_id: string;
      nama_pos: string;
      tahun_ajaran: string;
      target_nominal: number;
    }[] = [];

    insertedStudents.forEach((student, idx) => {
      const target = targetNominals[idx] || 0;
      if (student?.id && target > 0) {
        posPayloads.push({
          siswa_id: student.id,
          nama_pos: 'DSP & Sarana Montessori',
          tahun_ajaran: '2026/2027',
          target_nominal: target
        });
      }
    });

    if (posPayloads.length > 0) {
      if (!isDemoMode) {
        const { error: errPos } = await supabase
          .from(getTableName('iuran_tahunan_pos'))
          .insert(posPayloads);
        if (errPos) console.warn('Gagal membuat pos iuran tahunan:', errPos.message);
      } else {
        posPayloads.forEach((pos, idx) => {
          financeStore.posList.push({
            ...pos,
            id: `pos-${Date.now()}-${idx}`
          });
        });
      }
    }

    await financeStore.loadFinanceData();

    isSuccess.value = true;
    statusMsg.value = `Berhasil mengimpor ${insertedStudents.length} siswa ke dalam sistem Kindera!`;
    emit('import-completed');
  } catch (err: any) {
    isSuccess.value = false;
    const rawMsg = String(err?.message || 'Terjadi kesalahan.');
    if (rawMsg.toLowerCase().includes('row-level security') || rawMsg.includes('42501')) {
      statusMsg.value = `Gagal menyimpan ke Supabase (Kebijakan RLS memblokir akses).\nPastikan Anda sudah menjalankan script terbaru pada supabase/schema_kindera.sql di SQL Editor Supabase.`;
    } else {
      statusMsg.value = `Gagal memproses file: ${rawMsg}`;
    }
  } finally {
    isImporting.value = false;
  }
}

function downloadSampleTemplate() {
  const sampleData = [
    {
      'NIS': '',
      'Nama Lengkap': 'Nama Lengkap Siswa',
      'Nama Panggilan': 'Panggilan',
      'Kelas': 'Primary A',
      'Nama Wali': 'Nama Orang Tua / Wali',
      'Kontak Wali': '081234567890',
      'Target Iuran Tahunan': 6500000
    }
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Siswa');
  XLSX.writeFile(wb, 'Template_Import_Siswa_Kindera.xlsx');
}
</script>
