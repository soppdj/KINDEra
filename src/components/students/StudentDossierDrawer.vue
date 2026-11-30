<template>
  <div>
    <!-- Backdrop -->
    <div 
      v-if="isOpen && student"
      class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs transition-opacity"
      @click="close"
    ></div>

    <!-- Slide-over Drawer -->
    <div 
      class="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col"
      :class="isOpen && student ? 'translate-x-0' : 'translate-x-full'"
    >
      <div v-if="student" class="flex flex-col h-full">
        <!-- Drawer Header -->
        <div class="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-indigo-600 text-white font-bold flex items-center justify-center text-base shadow-sm shrink-0">
              {{ (student.nama_panggilan || student.nama_lengkap || '?').slice(0, 2).toUpperCase() }}
            </div>
            <div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {{ student.kelas }}
                </span>
                <span 
                  v-if="student.status_inklusif && student.status_inklusif.toLowerCase().includes('ya')" 
                  class="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200"
                >
                  {{ student.status_inklusif }}
                </span>
              </div>
              <h3 class="text-base font-bold text-slate-900 mt-0.5">{{ student.nama_lengkap }}</h3>
              <p class="text-xs text-slate-500 font-mono">
                NIS: {{ student.nis || '-' }}
                <span v-if="student.nisn"> • NISN: {{ student.nisn }}</span>
                <span v-if="student.jenis_kelamin"> • {{ student.jenis_kelamin }}</span>
              </p>
            </div>
          </div>

          <button @click="close" class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Drawer Body -->
        <div class="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          <!-- Guardian Contact & Student Metadata Card -->
          <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
            <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Informasi Orang Tua / Wali & Status</h4>
            <div class="flex items-center justify-between">
              <span class="text-slate-600">Nama Wali:</span>
              <span class="font-bold text-slate-800">{{ student.nama_wali || '-' }}</span>
            </div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-100">
              <span class="text-slate-600">Kontak WhatsApp:</span>
              <a 
                v-if="student.kontak_wali" 
                :href="`https://wa.me/${cleanPhone(student.kontak_wali)}`" 
                target="_blank" 
                class="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
              >
                <Phone class="w-3.5 h-3.5" /> {{ student.kontak_wali }}
              </a>
              <span v-else class="text-slate-400">-</span>
            </div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-100">
              <span class="text-slate-600">Status Inklusif:</span>
              <span class="font-semibold text-slate-800">{{ student.status_inklusif || 'Tidak' }}</span>
            </div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-100">
              <span class="text-slate-600">Kategori Biaya:</span>
              <span class="font-semibold text-slate-800">{{ student.kategori_biaya || 'Reguler' }}</span>
            </div>
          </div>

          <!-- Montessori Notes Block -->
          <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex items-center justify-between">
              <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Observasi Khusus Montessori</h4>
              <button 
                @click="saveSpecialNote" 
                class="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Simpan Catatan
              </button>
            </div>
            <textarea 
              v-model="editNotes" 
              rows="3" 
              class="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Catatan perkembangan kemandirian anak, aparatus favorit, dan karakter..."
            ></textarea>
          </div>

          <!-- Financial Snapshot for this student -->
          <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
            <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Status Keuangan Murid</h4>

            <!-- SPP summary -->
            <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-medium text-slate-600">Riwayat SPP Lunas:</span>
                <span class="font-bold text-emerald-700">{{ studentSppList.length }} Bulan Terbayar</span>
              </div>
              <div class="mt-2 flex flex-wrap gap-1">
                <span 
                  v-for="spp in studentSppList" 
                  :key="spp.id"
                  class="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200"
                >
                  {{ spp.bulan }} (Rp {{ (spp.nominal/1000).toFixed(0) }}k)
                </span>
                <span v-if="studentSppList.length === 0" class="text-slate-400 text-[10px]">Belum ada riwayat SPP</span>
              </div>
            </div>

            <!-- Tahunan pos & termin summary -->
            <div v-if="studentPos" class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-medium text-slate-600">Iuran Tahunan (DSP):</span>
                <span class="font-bold text-slate-800">Rp {{ totalTerminPaid.toLocaleString('id-ID') }} / Rp {{ studentPos.target_nominal.toLocaleString('id-ID') }}</span>
              </div>
              <div class="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                <div 
                  class="bg-indigo-600 h-1.5 rounded-full"
                  :style="{ width: `${Math.min(100, (totalTerminPaid / studentPos.target_nominal) * 100)}%` }"
                ></div>
              </div>
              <p class="text-[10px] text-slate-500">
                {{ studentTermins.length }} termin cicilan telah diverifikasi. Sisa: Rp {{ (studentPos.target_nominal - totalTerminPaid).toLocaleString('id-ID') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs">
          <button 
            @click="handleDeleteStudent"
            type="button"
            class="px-3 py-1.5 text-rose-600 hover:bg-rose-50 font-semibold rounded-lg transition-colors flex items-center gap-1"
          >
            <Trash2 class="w-3.5 h-3.5" /> Hapus Siswa
          </button>
          <button 
            @click="close"
            class="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg transition-colors"
          >
            Tutup Dossier
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { X, Phone, Trash2 } from 'lucide-vue-next';
import { useStudentStore } from '@/stores/studentStore';
import { useFinanceStore } from '@/stores/financeStore';

const studentStore = useStudentStore();
const financeStore = useFinanceStore();

const isOpen = computed(() => studentStore.isDrawerOpen);
const student = computed(() => studentStore.selectedStudent);

const editNotes = ref('');

watch(student, (s) => {
  if (s) {
    editNotes.value = s.catatan_khusus || '';
  }
}, { immediate: true });

const studentSppList = computed(() => {
  if (!student.value) return [];
  return financeStore.sppList.filter(s => s.siswa_id === student.value!.id && s.status === 'lunas');
});

const studentPos = computed(() => {
  if (!student.value) return null;
  return financeStore.posList.find(p => p.siswa_id === student.value!.id);
});

const studentTermins = computed(() => {
  if (!studentPos.value) return [];
  return financeStore.terminList.filter(t => t.pos_id === studentPos.value!.id);
});

const totalTerminPaid = computed(() => {
  return studentTermins.value.reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
});

function close() {
  studentStore.closeDossier();
}

function cleanPhone(phone: string) {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  }
  return cleaned;
}

async function saveSpecialNote() {
  if (!student.value) return;
  await studentStore.updateStudent(student.value.id, {
    catatan_khusus: editNotes.value
  });
}

async function handleDeleteStudent() {
  if (!student.value) return;
  if (confirm(`Hapus data siswa "${student.value.nama_lengkap}" dari sistem?`)) {
    try {
      await studentStore.deleteStudent(student.value.id);
    } catch (err: any) {
      alert(`Gagal menghapus siswa: ${err?.message || err}`);
    }
  }
}
</script>
