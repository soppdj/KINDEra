<template>
  <div class="space-y-5">
    <!-- Quota & Target Header Banner -->
    <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            PPDB TA 2026/2027
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-medium text-slate-500">Kuota Resmi TK Montessori</span>
        </div>
        <h3 class="text-lg font-bold text-slate-900 mt-1">Pipeline Penerimaan Calon Siswa Baru</h3>
        <p class="text-xs text-slate-500 mt-0.5">
          Monitoring tahapan seleksi kesiapan ananda hingga pembayaran daftar ulang lunas
        </p>
      </div>

      <!-- Quota Meter -->
      <div class="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
        <div class="text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Keterisian</span>
          <span class="text-base font-extrabold text-slate-900">{{ ppdbStore.terdaftarCount }} / 50</span>
        </div>
        <div class="h-8 w-px bg-slate-200"></div>
        <div class="text-center">
          <span class="text-[10px] uppercase font-bold text-slate-400 block">Sisa Kursi</span>
          <span class="text-base font-extrabold text-emerald-700">{{ ppdbStore.sisaKursi }} Kursi</span>
        </div>
        <button 
          @click="isAddModalOpen = true" 
          type="button" 
          class="ml-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Plus class="w-3.5 h-3.5" /> Tambah Calon
        </button>
      </div>
    </div>

    <!-- Funnel Stage Columns (Kanban Style) -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-3">
      <div 
        v-for="col in columns" 
        :key="col.stage"
        class="bg-slate-100/70 rounded-xl p-3 border border-slate-200/80 flex flex-col min-h-[460px]"
      >
        <!-- Column Header -->
        <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full" :class="col.colorDot"></span>
            <h4 class="text-xs font-bold text-slate-800">{{ col.title }}</h4>
          </div>
          <span class="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
            {{ getApplicantsByStage(col.stage).length }}
          </span>
        </div>

        <!-- Applicant Cards -->
        <div class="space-y-2 flex-1 overflow-y-auto">
          <div 
            v-for="app in getApplicantsByStage(col.stage)" 
            :key="app.id"
            class="bg-white p-3 rounded-lg border border-slate-200 shadow-xs space-y-2 hover:border-slate-300 transition-all"
          >
            <div class="flex items-start justify-between">
              <div>
                <h5 class="text-xs font-bold text-slate-900 leading-snug">{{ app.nama_calon }}</h5>
                <p class="text-[10px] text-slate-400">Panggilan: {{ app.nama_panggilan }}</p>
              </div>
              <span class="text-[9px] font-mono text-slate-400 px-1 py-0.5 bg-slate-50 rounded">
                {{ app.tahun_ajaran }}
              </span>
            </div>

            <p v-if="app.catatan_observasi" class="text-[10.5px] text-slate-600 italic bg-slate-50 p-1.5 rounded border border-slate-100 leading-tight">
              "{{ app.catatan_observasi }}"
            </p>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
              <span class="text-slate-500 font-mono">{{ app.kontak_ortu }}</span>
              <!-- Quick Stage Mover -->
              <select 
                :value="app.status_tahap" 
                @change="changeStage(app.id, ($event.target as HTMLSelectElement).value as any)"
                class="text-[10px] font-medium bg-slate-100 rounded px-1.5 py-0.5 border border-slate-200 text-slate-700 focus:outline-none"
              >
                <option value="inquiry">Inquiry</option>
                <option value="formulir">Formulir</option>
                <option value="observasi">Observasi</option>
                <option value="diterima">Diterima</option>
                <option value="daftar_ulang">Daftar Ulang</option>
              </select>
            </div>
          </div>

          <div 
            v-if="getApplicantsByStage(col.stage).length === 0" 
            class="h-24 flex items-center justify-center text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg"
          >
            Kosong
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Calon Siswa Baru -->
    <div 
      v-if="isAddModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isAddModalOpen = false"
    >
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <h3 class="text-base font-bold text-slate-900 mb-1">Tambah Calon Murid PPDB</h3>
        <p class="text-xs text-slate-500 mb-4">Input data calon peserta didik baru TA 2026/2027</p>

        <form @submit.prevent="submitAddApplicant" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Calon Siswa</label>
            <input 
              v-model="newApp.nama_calon" 
              type="text" 
              required
              placeholder="Contoh: Arkan Malik Al-Ghifari"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Panggilan</label>
              <input 
                v-model="newApp.nama_panggilan" 
                type="text" 
                required
                placeholder="Arkan"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp Ortu</label>
              <input 
                v-model="newApp.kontak_ortu" 
                type="text" 
                placeholder="081299887766"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tahap Awal</label>
            <select 
              v-model="newApp.status_tahap" 
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="inquiry">Inquiry (Tanya-tanya)</option>
              <option value="formulir">Formulir (Mengisi Berkas)</option>
              <option value="observasi">Observasi (Jadwal Observasi)</option>
              <option value="diterima">Diterima</option>
              <option value="daftar_ulang">Daftar Ulang (Lunas/Cicil)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Observasi / Kebutuhan</label>
            <textarea 
              v-model="newApp.catatan_observasi" 
              rows="2"
              placeholder="Kesiapan adaptasi, kemandirian toilet training, sensori motorik..."
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            ></textarea>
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
              class="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs"
            >
              Simpan Calon
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from 'lucide-vue-next';
import { usePpdbStore, type StagePpdb } from '@/stores/ppdbStore';

const ppdbStore = usePpdbStore();
const isAddModalOpen = ref(false);

const columns = [
  { stage: 'inquiry' as StagePpdb, title: '1. Inquiry', colorDot: 'bg-slate-400' },
  { stage: 'formulir' as StagePpdb, title: '2. Formulir', colorDot: 'bg-sky-500' },
  { stage: 'observasi' as StagePpdb, title: '3. Observasi', colorDot: 'bg-amber-500' },
  { stage: 'diterima' as StagePpdb, title: '4. Diterima', colorDot: 'bg-indigo-500' },
  { stage: 'daftar_ulang' as StagePpdb, title: '5. Daftar Ulang', colorDot: 'bg-emerald-500' },
];

const newApp = ref({
  nama_calon: '',
  nama_panggilan: '',
  kontak_ortu: '',
  status_tahap: 'inquiry' as StagePpdb,
  nominal_biaya_masuk: 7500000,
  nominal_terbayar: 0,
  catatan_observasi: '',
  tahun_ajaran: '2026/2027'
});

function getApplicantsByStage(stage: StagePpdb) {
  return ppdbStore.applicants.filter(a => a.status_tahap === stage);
}

async function changeStage(id: string, stage: StagePpdb) {
  await ppdbStore.updateApplicantStatus(id, stage);
}

async function submitAddApplicant() {
  if (!newApp.value.nama_calon) return;

  await ppdbStore.addApplicant({
    nama_calon: newApp.value.nama_calon,
    nama_panggilan: newApp.value.nama_panggilan || newApp.value.nama_calon.split(' ')[0],
    kontak_ortu: newApp.value.kontak_ortu,
    status_tahap: newApp.value.status_tahap,
    nominal_biaya_masuk: newApp.value.nominal_biaya_masuk,
    nominal_terbayar: newApp.value.nominal_terbayar,
    catatan_observasi: newApp.value.catatan_observasi,
    tahun_ajaran: newApp.value.tahun_ajaran
  });

  isAddModalOpen.value = false;
  // reset
  newApp.value = {
    nama_calon: '',
    nama_panggilan: '',
    kontak_ortu: '',
    status_tahap: 'inquiry',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 0,
    catatan_observasi: '',
    tahun_ajaran: '2026/2027'
  };
}
</script>
