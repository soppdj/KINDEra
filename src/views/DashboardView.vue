<template>
  <div class="space-y-6">
    <!-- Top Welcome Banner -->
    <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Sistem Informasi Eksekutif
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs text-slate-300">{{ todayFormatted }}</span>
        </div>
        <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight mt-1.5">
          Selamat Datang, {{ settingsStore.settings.nama_kepsek }}
        </h2>
        <p class="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
          Pusat kendali operasional, keuangan, supervisi Montessori, dan penerimaan murid baru TK Khoirur Rooziqiin.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <router-link 
          to="/reports" 
          class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-1.5 border border-white/10"
        >
          <FileText class="w-3.5 h-3.5" />
          <span>Laporan</span>
        </router-link>

        <router-link 
          to="/supervisi" 
          class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tulis Supervisi Hari Ini</span>
        </router-link>
      </div>
    </div>

    <!-- 4 KPI Cards -->
    <MetricCards />

    <!-- 3D Highcharts Section -->
    <Chart3DTarget />

    <!-- Bottom Two Columns: Recent Activities & Quick Telegram Bot Guide -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <RecentActivities />
      </div>

      <!-- Telegram Quick Integration Card -->
      <div class="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-2 mb-2 text-slate-900">
            <div class="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Send class="w-4 h-4" />
            </div>
            <h3 class="text-xs font-bold uppercase tracking-wider">Multi-Channel Telegram Bot</h3>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            Catat pembayaran langsung lewat Telegram sambil bergerak memeriksa sentra Montessori tanpa perlu buka laptop.
          </p>

          <div class="mt-4 space-y-2.5">
            <div class="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <span class="text-[10px] font-bold text-slate-500 block uppercase">1. Format SPP Bulanan:</span>
              <code class="block mt-0.5 text-emerald-800 font-mono text-[11px] font-semibold">
                spp, rayyan, juli, 450000
              </code>
            </div>

            <div class="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <span class="text-[10px] font-bold text-slate-500 block uppercase">2. Format Iuran Tahunan:</span>
              <code class="block mt-0.5 text-indigo-800 font-mono text-[11px] font-semibold">
                tahunan, dimas, 2, 500000
              </code>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Upload foto = simpan bukti</span>
          <router-link to="/settings" class="text-emerald-700 font-semibold hover:underline">
            Setting ID Bot →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { FileText, Plus, Send } from 'lucide-vue-next';
import { useSettingsStore } from '@/stores/settingsStore';
import MetricCards from '@/components/dashboard/MetricCards.vue';
import Chart3DTarget from '@/components/dashboard/Chart3DTarget.vue';
import RecentActivities from '@/components/dashboard/RecentActivities.vue';

const settingsStore = useSettingsStore();

const todayFormatted = computed(() => {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date());
});
</script>
