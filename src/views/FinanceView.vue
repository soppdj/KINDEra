<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900">Manajemen Keuangan Sekolah</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Monitoring penerimaan SPP bulanan dan cicilan iuran tahunan (DSP & Sarana Montessori)
        </p>
      </div>

      <!-- Segmented Tab Switcher -->
      <div class="bg-slate-200/80 p-1 rounded-xl flex items-center gap-1 self-start sm:self-auto">
        <button
          @click="activeTab = 'spp'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
          :class="[
            activeTab === 'spp' 
              ? 'bg-white text-slate-900 shadow-xs' 
              : 'text-slate-600 hover:text-slate-900'
          ]"
        >
          SPP Bulanan
        </button>
        <button
          @click="activeTab = 'tahunan'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
          :class="[
            activeTab === 'tahunan' 
              ? 'bg-white text-slate-900 shadow-xs' 
              : 'text-slate-600 hover:text-slate-900'
          ]"
        >
          Iuran Tahunan
        </button>
      </div>
    </div>

    <!-- Active Tab Component -->
    <div v-if="activeTab === 'spp'">
      <TableSppBulanan />
    </div>
    <div v-else>
      <TableIuranTahunan />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TableSppBulanan from '@/components/finance/TableSppBulanan.vue';
import TableIuranTahunan from '@/components/finance/TableIuranTahunan.vue';

const activeTab = ref<'spp' | 'tahunan'>('spp');
</script>
