<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- Card 1: Serapan SPP Realtime -->
    <div class="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-emerald-300 transition-colors">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Serapan SPP ({{ (financeStore.selectedBulan || 'BULAN INI').toUpperCase() }})</span>
        <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <CreditCard class="w-4 h-4" />
        </div>
      </div>
      <div class="mt-3">
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold tracking-tight text-slate-900">{{ financeStore.sppPercentage }}%</span>
          <span class="text-xs font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
            {{ financeStore.sppLunasCount }} Siswa Lunas
          </span>
        </div>
        <p class="text-xs text-slate-500 mt-1">
          Rp {{ formatRupiah(bulanIniMasuk) }} / Rp {{ formatRupiah(financeStore.targetSppBulanIni) }}
        </p>
      </div>
      <!-- Progress Bar -->
      <div class="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
        <div 
          class="bg-emerald-600 h-1.5 rounded-full transition-all duration-500" 
          :style="{ width: `${financeStore.sppPercentage}%` }"
        ></div>
      </div>
    </div>

    <!-- Card 2: Iuran Tahunan -->
    <div class="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between group hover:border-indigo-300 transition-colors">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Iuran Tahunan</span>
        <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Coins class="w-4 h-4" />
        </div>
      </div>
      <div class="mt-3">
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold tracking-tight text-slate-900">
            Rp {{ formatCompact(financeStore.totalTahunanMasuk) }}
          </span>
          <span class="text-xs font-medium text-slate-500">
            {{ ((financeStore.totalTahunanMasuk / (financeStore.totalTahunanTarget || 1)) * 100).toFixed(0) }}%
          </span>
        </div>
        <p class="text-xs text-slate-500 mt-1">
          {{ financeStore.terminList.length }} Termin Masuk • Target Rp {{ formatCompact(financeStore.totalTahunanTarget) }}
        </p>
      </div>
      <!-- Progress Bar -->
      <div class="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
        <div 
          class="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" 
          :style="{ width: `${Math.min(100, (financeStore.totalTahunanMasuk / (financeStore.totalTahunanTarget || 1)) * 100)}%` }"
        ></div>
      </div>
    </div>

    <!-- Card 3: PPDB Pipeline -->
    <div class="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between group hover:border-amber-300 transition-colors">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pipeline PPDB 26/27</span>
        <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <Users class="w-4 h-4" />
        </div>
      </div>
      <div class="mt-3">
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold tracking-tight text-slate-900">
            {{ ppdbStore.terdaftarCount }} <span class="text-sm font-normal text-slate-400">/ 50 Kuota</span>
          </span>
        </div>
        <p class="text-xs text-amber-700 font-medium mt-1">
          Sisa {{ ppdbStore.sisaKursi }} Kursi Tersedia
        </p>
      </div>
      <!-- Progress Bar -->
      <div class="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
        <div 
          class="bg-amber-500 h-1.5 rounded-full transition-all duration-500" 
          :style="{ width: `${(ppdbStore.terdaftarCount / ppdbStore.kuotaTarget) * 100}%` }"
        ></div>
      </div>
    </div>

    <!-- Card 4: Agenda Kepala Sekolah -->
    <router-link 
      to="/agenda" 
      class="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between group hover:border-sky-300 transition-colors block"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Agenda</span>
        <div class="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
          <Calendar class="w-4 h-4" />
        </div>
      </div>
      <div class="mt-3">
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold tracking-tight text-slate-900">
            {{ agendaStore.agendaList.length }}
          </span>
          <span class="text-xs font-medium text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/60">
            Bulan {{ currentMonthIndo }}
          </span>
        </div>
        <p class="text-xs text-slate-500 mt-1">
          Jadwal & Agenda Kepala Sekolah
        </p>
      </div>
      <div class="mt-3 flex items-center justify-between text-[11px] text-slate-400">
        <span>Aktivitas Mendatang</span>
        <span class="font-medium text-sky-600 group-hover:underline">Buka Agenda →</span>
      </div>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { CreditCard, Coins, Users, Calendar } from 'lucide-vue-next';
import { useFinanceStore } from '@/stores/financeStore';
import { usePpdbStore } from '@/stores/ppdbStore';
import { useAgendaStore } from '@/stores/agendaStore';

const financeStore = useFinanceStore();
const ppdbStore = usePpdbStore();
const agendaStore = useAgendaStore();

const bulanIndo = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const currentMonthIndo = computed(() => {
  return bulanIndo[new Date().getMonth()];
});

const bulanIniMasuk = computed(() => {
  return financeStore.sppList
    .filter(s => s.bulan.toLowerCase() === financeStore.selectedBulan.toLowerCase())
    .reduce((acc, s) => acc + Number(s.nominal || 0), 0);
});

function formatRupiah(val: number) {
  return (val || 0).toLocaleString('id-ID');
}

function formatCompact(val: number) {
  if (val >= 1000000) {
    return (val / 1000000).toFixed(1) + ' Jt';
  }
  return val.toLocaleString('id-ID');
}
</script>
