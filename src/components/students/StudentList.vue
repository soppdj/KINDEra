<template>
  <div class="space-y-4">
    <!-- Header / Actions Bar -->
    <div class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
      <div class="flex flex-1 items-center gap-2 max-w-md">
        <div class="relative w-full">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            v-model="studentStore.searchQuery"
            type="text" 
            placeholder="Cari nama lengkap, panggilan, atau NIS..."
            class="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <select 
          v-model="studentStore.selectedKelas" 
          class="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none"
        >
          <option value="all">Semua Kelas ({{ studentStore.students.length }})</option>
          <option v-for="cls in studentStore.availableClasses" :key="cls" :value="cls">
            {{ cls }}
          </option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <span class="hidden md:inline-flex px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600">
          {{ studentStore.filteredStudents.length }} Siswa
        </span>

        <button 
          @click="isImportModalOpen = true" 
          type="button"
          class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <FileSpreadsheet class="w-3.5 h-3.5 text-emerald-600" />
          <span>Import Excel / CSV</span>
        </button>

        <button 
          @click="isAddModalOpen = true" 
          type="button"
          class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tambah Siswa</span>
        </button>
      </div>
    </div>

    <!-- Supabase Connection / Error Alert -->
    <div v-if="studentStore.lastError" class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
      <span>
        <strong>Kendala Sinkronisasi Supabase:</strong> {{ studentStore.lastError }} — Pastikan script terbaru <code class="font-mono bg-white/80 px-1 rounded">supabase/schema_kindera.sql</code> sudah dijalankan.
      </span>
      <button @click="studentStore.loadStudents()" class="px-2.5 py-1 rounded bg-white border border-rose-200 font-semibold hover:bg-rose-100 shrink-0">
        Muat Ulang
      </button>
    </div>

    <!-- Student Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      <div 
        v-for="s in studentStore.filteredStudents" 
        :key="s.id"
        @click="studentStore.openDossier(s)"
        class="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between group"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-10 h-10 shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center justify-center text-sm shadow-xs group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                {{ (s.nama_panggilan || s.nama_lengkap || '?').slice(0, 2).toUpperCase() }}
              </div>
              <div class="min-w-0">
                <h4 class="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors truncate">
                  {{ s.nama_lengkap }}
                </h4>
                <p class="text-[11px] text-slate-500 font-mono">
                  NIS: {{ s.nis || '-' }}<span v-if="s.jenis_kelamin"> • {{ s.jenis_kelamin }}</span>
                </p>
              </div>
            </div>

            <div class="flex flex-col items-end gap-1 shrink-0">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold tracking-tight bg-slate-100 text-slate-700 border border-slate-200">
                {{ s.kelas }}
              </span>
              <span 
                v-if="s.status_inklusif && s.status_inklusif.toLowerCase().includes('ya')" 
                class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200"
              >
                {{ s.status_inklusif }}
              </span>
            </div>
          </div>

          <p v-if="s.catatan_khusus" class="mt-3 text-[11px] text-slate-600 line-clamp-2 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
            "{{ s.catatan_khusus }}"
          </p>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
          <div class="text-slate-500 truncate max-w-[180px]">
            <span>Wali: </span>
            <span class="font-medium text-slate-700">{{ s.nama_wali || '-' }}</span>
          </div>
          <span class="text-emerald-700 font-semibold group-hover:underline flex items-center gap-0.5 shrink-0">
            Buka Dossier →
          </span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="studentStore.filteredStudents.length === 0" class="py-12 text-center bg-white rounded-xl border border-slate-200">
      <Users class="w-10 h-10 mx-auto text-slate-300 mb-2" />
      <p class="text-xs font-bold text-slate-700">Tidak ada siswa yang ditemukan</p>
      <p class="text-[11px] text-slate-400 mt-0.5">Coba ubah kata kunci pencarian atau filter kelas.</p>
    </div>

    <!-- Modal Tambah Siswa Manual -->
    <div 
      v-if="isAddModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isAddModalOpen = false"
    >
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <h3 class="text-base font-bold text-slate-900 mb-1">Tambah Siswa Baru</h3>
        <p class="text-xs text-slate-500 mb-4">Daftarkan peserta didik baru ke sistem Kindera</p>

        <form @submit.prevent="submitAddStudent" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
            <input 
              v-model="newStudent.nama_lengkap" 
              type="text" 
              required
              placeholder="Contoh: Muhammad Rayyan Al-Fatih"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Panggilan</label>
              <input 
                v-model="newStudent.nama_panggilan" 
                type="text" 
                required
                placeholder="Rayyan"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
              <input 
                v-model="newStudent.kelas" 
                list="kindera-kelas-list"
                required
                placeholder="Pilih atau ketik kelas..."
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
              <datalist id="kindera-kelas-list">
                <option v-for="cls in studentStore.availableClasses" :key="cls" :value="cls" />
              </datalist>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
              <select 
                v-model="newStudent.jenis_kelamin" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status Inklusif</label>
              <select 
                v-model="newStudent.status_inklusif" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Tidak">Tidak</option>
                <option value="Ya (GPK)">Ya (GPK)</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Orang Tua / Wali</label>
              <input 
                v-model="newStudent.nama_wali" 
                type="text" 
                placeholder="dr. Hendra Pratama"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp Wali</label>
              <input 
                v-model="newStudent.kontak_wali" 
                type="text" 
                placeholder="081234567890"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Target Iuran Tahunan (Opsional)</label>
            <input 
              v-model.number="targetTahunanAwal" 
              type="number" 
              step="500000"
              placeholder="6000000"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            />
          </div>

          <div v-if="addError" class="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {{ addError }}
          </div>

          <div class="flex justify-end gap-2 pt-3">
            <button 
              @click="isAddModalOpen = false" 
              type="button" 
              class="px-3.5 py-1.5 text-xs text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button 
              type="submit" 
              :disabled="isSubmitting"
              class="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg shadow-xs"
            >
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Siswa' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Dossier Drawer & Bulk Import Modal -->
    <StudentDossierDrawer />
    <ModalBulkImport v-model="isImportModalOpen" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Search, Plus, FileSpreadsheet, Users } from 'lucide-vue-next';
import { useStudentStore } from '@/stores/studentStore';
import { useFinanceStore } from '@/stores/financeStore';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';
import StudentDossierDrawer from './StudentDossierDrawer.vue';
import ModalBulkImport from './ModalBulkImport.vue';

const studentStore = useStudentStore();
const financeStore = useFinanceStore();

const isAddModalOpen = ref(false);
const isImportModalOpen = ref(false);
const isSubmitting = ref(false);
const addError = ref('');

const newStudent = ref({
  nama_lengkap: '',
  nama_panggilan: '',
  kelas: 'Primary A',
  jenis_kelamin: 'L',
  status_inklusif: 'Tidak',
  nama_wali: '',
  kontak_wali: ''
});

const targetTahunanAwal = ref(6000000);

async function submitAddStudent() {
  if (!newStudent.value.nama_lengkap) return;
  addError.value = '';
  isSubmitting.value = true;

  try {
    const nis = `2026${String(Date.now()).slice(-4)}`;
    const created = await studentStore.addStudent({
      nis,
      nama_lengkap: newStudent.value.nama_lengkap,
      nama_panggilan: newStudent.value.nama_panggilan || newStudent.value.nama_lengkap.split(' ')[0],
      kelas: newStudent.value.kelas,
      jenis_kelamin: newStudent.value.jenis_kelamin,
      status_inklusif: newStudent.value.status_inklusif,
      kategori_biaya: 'Reguler',
      nama_wali: newStudent.value.nama_wali,
      kontak_wali: newStudent.value.kontak_wali,
      status: 'aktif'
    });

    if (targetTahunanAwal.value > 0 && created?.id) {
      if (!isDemoMode) {
        await supabase.from(getTableName('iuran_tahunan_pos')).insert([{
          siswa_id: created.id,
          nama_pos: 'DSP & Sarana Montessori',
          tahun_ajaran: '2026/2027',
          target_nominal: targetTahunanAwal.value
        }]);
        await financeStore.loadFinanceData();
      } else {
        financeStore.posList.push({
          id: 'pos-' + Date.now(),
          siswa_id: created.id,
          nama_pos: 'DSP & Sarana Montessori',
          tahun_ajaran: '2026/2027',
          target_nominal: targetTahunanAwal.value
        });
      }
    }

    isAddModalOpen.value = false;
    newStudent.value = {
      nama_lengkap: '',
      nama_panggilan: '',
      kelas: 'Primary A',
      jenis_kelamin: 'L',
      status_inklusif: 'Tidak',
      nama_wali: '',
      kontak_wali: ''
    };
  } catch (err: any) {
    addError.value = err?.message || 'Gagal menyimpan data siswa.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>
