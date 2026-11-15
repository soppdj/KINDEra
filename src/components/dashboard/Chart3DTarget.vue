<template>
  <div class="p-5 rounded-xl bg-white border border-slate-200/90 shadow-xs">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <div>
        <h3 class="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <span>Target vs Realisasi SPP 12 Bulan</span>
          <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            TA 2026/2027
          </span>
        </h3>
        <p class="text-xs text-slate-500 mt-0.5">
          Perbandingan target anggaran kas per bulan vs pemasukan aktual terverifikasi
        </p>
      </div>

      <div class="flex items-center gap-3 text-xs">
        <div class="flex items-center gap-1.5">
          <span class="w-3 h-3 rounded bg-slate-300"></span>
          <span class="text-slate-600">Target (Rp 25 Jt)</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="w-3 h-3 rounded bg-emerald-600"></span>
          <span class="text-slate-800 font-medium">Realisasi Kas</span>
        </div>
      </div>
    </div>

    <!-- 3D Chart Container -->
    <div ref="chartContainer" class="w-full h-80 min-h-[320px]"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import Highcharts from 'highcharts';
import highcharts3d from 'highcharts/highcharts-3d';
import { useFinanceStore } from '@/stores/financeStore';

// Initialize 3D module
highcharts3d(Highcharts);

const chartContainer = ref<HTMLElement | null>(null);
const financeStore = useFinanceStore();
let chartInstance: Highcharts.Chart | null = null;

const categories = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];

function initChart() {
  if (!chartContainer.value) return;

  // Realisasi data based on financeStore or realistic Montessori school timeline
  const realisasiData = [24.5, 25.0, 23.8, 25.0, 24.2, 0, 0, 0, 0, 0, 0, 0];

  chartInstance = Highcharts.chart(chartContainer.value, {
    chart: {
      type: 'column',
      options3d: {
        enabled: true,
        alpha: 12,
        beta: 18,
        depth: 60,
        viewDistance: 25
      },
      backgroundColor: 'transparent',
      style: {
        fontFamily: 'Inter, sans-serif'
      }
    },
    title: { text: '' },
    credits: { enabled: false },
    xAxis: {
      categories: categories,
      labels: {
        style: { color: '#64748b', fontSize: '11px', fontWeight: '500' }
      },
      gridLineWidth: 0
    },
    yAxis: {
      min: 0,
      title: { 
        text: 'Nominal (Juta Rupiah)',
        style: { color: '#64748b', fontSize: '11px' }
      },
      labels: {
        style: { color: '#64748b', fontSize: '11px' },
        formatter: function() {
          return 'Rp ' + this.value + 'M';
        }
      },
      gridLineColor: '#f1f5f9'
    },
    tooltip: {
      headerFormat: '<b>Bulan {point.key}</b><br>',
      pointFormat: '{series.name}: <b>Rp {point.y} Juta</b>',
      backgroundColor: '#ffffff',
      borderColor: '#e2e8f0',
      borderRadius: 8,
      shadow: true
    },
    plotOptions: {
      column: {
        depth: 35,
        grouping: true,
        shadow: false,
        borderRadius: 3
      }
    },
    series: [
      {
        type: 'column',
        name: 'Target SPP',
        data: [25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25],
        color: '#cbd5e1' // Slate matte (background)
      },
      {
        type: 'column',
        name: 'Realisasi Masuk',
        data: realisasiData,
        color: '#059669' // Emerald vibrant (foreground)
      }
    ]
  });
}

onMounted(() => {
  initChart();
});

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>
