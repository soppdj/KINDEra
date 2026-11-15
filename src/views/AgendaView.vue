<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            Kalender Eksekutif
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-semibold text-slate-600">{{ todayFormatted }}</span>
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900 mt-1">Agenda Kepala Sekolah</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Jadwal supervisi kelas, pertemuan orang tua murid, agenda yayasan, dan kegiatan sekolah
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button 
          @click="isAddModalOpen = true" 
          type="button" 
          class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        >
          <Plus class="w-3.5 h-3.5" /> Tambah Agenda
        </button>
      </div>
    </div>

    <!-- 3 Quick Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Agenda</span>
          <p class="text-xl font-bold text-slate-900 mt-0.5">{{ agendaStore.agendaList.length }}</p>
        </div>
        <div class="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Calendar class="w-5 h-5" />
        </div>
      </div>

      <div class="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-amber-600">Agenda Hari Ini</span>
          <p class="text-xl font-bold text-amber-700 mt-0.5">{{ agendaStore.todayCount }}</p>
        </div>
        <div class="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <Clock class="w-5 h-5" />
        </div>
      </div>

      <div class="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Telah Selesai</span>
          <p class="text-xl font-bold text-indigo-700 mt-0.5">
            {{ agendaStore.agendaList.filter(a => a.status === 'Selesai').length }}
          </p>
        </div>
        <div class="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <CheckCircle2 class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 text-xs">
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="kat in kategoriOptions"
          :key="kat.value"
          @click="agendaStore.selectedKategori = kat.value"
          class="px-3 py-1.5 rounded-lg font-medium transition-all"
          :class="[
            agendaStore.selectedKategori === kat.value
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          ]"
        >
          {{ kat.label }}
        </button>
      </div>

      <select 
        v-model="agendaStore.selectedStatus"
        class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none"
      >
        <option value="all">Semua Status</option>
        <option value="Akan Datang">Akan Datang</option>
        <option value="Selesai">Selesai</option>
        <option value="Ditunda">Ditunda</option>
      </select>
    </div>

    <!-- Agenda List -->
    <div class="space-y-3">
      <div 
        v-if="agendaStore.filteredAgenda.length === 0" 
        class="py-12 text-center bg-white rounded-2xl border border-slate-200"
      >
        <Calendar class="w-10 h-10 mx-auto text-slate-300 mb-2" />
        <p class="text-xs font-bold text-slate-700">Tidak ada agenda pada kategori ini</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Klik tombol "Tambah Agenda" di atas untuk menambahkan jadwal kegiatan baru.</p>
      </div>

      <div 
        v-for="item in agendaStore.filteredAgenda" 
        :key="item.id"
        class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-300"
        :class="{ 'opacity-60 bg-slate-50/70': item.status === 'Selesai' }"
      >
        <div class="flex items-start gap-3.5">
          <div 
            class="w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 border"
            :class="getDateBoxClass(item.tanggal)"
          >
            <span class="text-[10px] uppercase font-bold tracking-tight">{{ getMonthShort(item.tanggal) }}</span>
            <span class="text-base font-black leading-none">{{ getDayNum(item.tanggal) }}</span>
          </div>

          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span 
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                :class="getCategoryTagClass(item.kategori)"
              >
                {{ item.kategori }}
              </span>
              <span 
                class="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                :class="item.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'"
              >
                {{ item.status }}
              </span>
            </div>

            <h3 
              class="text-sm font-bold text-slate-900"
              :class="{ 'line-through text-slate-500': item.status === 'Selesai' }"
            >
              {{ item.judul }}
            </h3>

            <div class="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span class="flex items-center gap-1 font-mono">
                <Clock class="w-3.5 h-3.5 text-slate-400" /> {{ item.waktu }}
              </span>
              <span class="flex items-center gap-1">
                <MapPin class="w-3.5 h-3.5 text-slate-400" /> {{ item.lokasi }}
              </span>
            </div>

            <p v-if="item.keterangan" class="text-[11px] text-slate-600 mt-2 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
              "{{ item.keterangan }}"
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button 
            @click="agendaStore.toggleStatus(item.id)"
            type="button"
            class="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1"
            :class="[
              item.status === 'Selesai'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            ]"
          >
            <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
            <span>{{ item.status === 'Selesai' ? 'Buka Kembali' : 'Tandai Selesai' }}</span>
          </button>

          <button 
            @click="agendaStore.deleteAgenda(item.id)"
            type="button"
            class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Hapus Agenda"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Agenda -->
    <div 
      v-if="isAddModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isAddModalOpen = false"
    >
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <h3 class="text-base font-bold text-slate-900 mb-1">Tambah Agenda Kegiatan</h3>
        <p class="text-xs text-slate-500 mb-4">Catat jadwal kegiatan baru Kepala Sekolah</p>

        <form @submit.prevent="submitAddAgenda" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Agenda</label>
            <input 
              v-model="newAgenda.judul" 
              type="text" 
              required
              placeholder="Contoh: Supervisi Sentra Montessori & Evaluasi Guru"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
              <input 
                v-model="newAgenda.tanggal" 
                type="date" 
                required
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Waktu</label>
              <input 
                v-model="newAgenda.waktu" 
                type="text" 
                placeholder="09:00 - 10:30"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select 
                v-model="newAgenda.kategori" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Supervisi">Supervisi</option>
                <option value="Wali Murid">Wali Murid</option>
                <option value="Yayasan">Yayasan</option>
                <option value="PPDB">PPDB</option>
                <option value="Akademik">Akademik</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Lokasi</label>
              <input 
                v-model="newAgenda.lokasi" 
                type="text" 
                placeholder="Ruang Kelas / Aula"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Tambahan</label>
            <textarea 
              v-model="newAgenda.keterangan" 
              rows="2"
              placeholder="Hal yang perlu disiapkan..."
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
              Simpan Agenda
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Calendar, Plus, Clock, MapPin, CheckCircle2, Trash2 } from 'lucide-vue-next';
import { useAgendaStore, type AgendaKategori } from '@/stores/agendaStore';

const agendaStore = useAgendaStore();

const isAddModalOpen = ref(false);

const todayFormatted = computed(() => {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date());
});

const kategoriOptions = [
  { label: 'Semua', value: 'all' },
  { label: 'Supervisi', value: 'Supervisi' },
  { label: 'Wali Murid', value: 'Wali Murid' },
  { label: 'Yayasan', value: 'Yayasan' },
  { label: 'PPDB', value: 'PPDB' },
  { label: 'Akademik', value: 'Akademik' },
];

const newAgenda = ref({
  judul: '',
  tanggal: new Date().toISOString().split('T')[0],
  waktu: '09:00 - 10:30',
  kategori: 'Supervisi' as AgendaKategori,
  lokasi: 'Ruang Kepala Sekolah',
  status: 'Akan Datang' as const,
  keterangan: ''
});

onMounted(() => {
  agendaStore.loadAgenda();
});

function getMonthShort(d: string) {
  if (!d) return '';
  return new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(d));
}

function getDayNum(d: string) {
  if (!d) return '';
  return new Date(d).getDate();
}

function getDateBoxClass(d: string) {
  const isToday = d === new Date().toISOString().split('T')[0];
  if (isToday) {
    return 'bg-emerald-600 text-white border-emerald-600';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

function getCategoryTagClass(k: AgendaKategori) {
  switch (k) {
    case 'Supervisi': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Wali Murid': return 'bg-sky-50 text-sky-700 border border-sky-200';
    case 'Yayasan': return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
    case 'PPDB': return 'bg-amber-50 text-amber-700 border border-amber-200';
    default: return 'bg-slate-100 text-slate-700 border border-slate-200';
  }
}

function submitAddAgenda() {
  if (!newAgenda.value.judul) return;

  agendaStore.addAgenda({
    judul: newAgenda.value.judul,
    tanggal: newAgenda.value.tanggal,
    waktu: newAgenda.value.waktu,
    kategori: newAgenda.value.kategori,
    lokasi: newAgenda.value.lokasi,
    status: 'Akan Datang',
    keterangan: newAgenda.value.keterangan
  });

  isAddModalOpen.value = false;
  newAgenda.value = {
    judul: '',
    tanggal: new Date().toISOString().split('T')[0],
    waktu: '09:00 - 10:30',
    kategori: 'Supervisi',
    lokasi: 'Ruang Kepala Sekolah',
    status: 'Akan Datang',
    keterangan: ''
  };
}
</script>
