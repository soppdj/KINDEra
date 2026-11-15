<template>
  <div class="p-5 rounded-xl bg-white border border-slate-200/90 shadow-xs">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h3 class="text-sm font-bold text-slate-900 tracking-tight">Aktivitas Finansial Terkini</h3>
        <p class="text-xs text-slate-500 mt-0.5">Transaksi masuk dari Web & Telegram Bot</p>
      </div>

      <router-link to="/finance" class="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
        <span>Lihat Semua</span>
        <ArrowUpRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <div class="divide-y divide-slate-100">
      <div 
        v-for="item in recentItems" 
        :key="item.id" 
        class="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-lg transition-colors"
      >
        <div class="flex items-center gap-3">
          <!-- Icon indicator by channel -->
          <div 
            class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            :class="[
              item.metode_input === 'telegram' 
                ? 'bg-sky-50 text-sky-600 border border-sky-100' 
                : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
            ]"
          >
            <Send v-if="item.metode_input === 'telegram'" class="w-4 h-4" />
            <Globe v-else class="w-4 h-4" />
          </div>

          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-slate-800">{{ getStudentName(item.siswa_id) }}</span>
              <span 
                class="px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider"
                :class="[
                  item.metode_input === 'telegram' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'
                ]"
              >
                {{ item.metode_input === 'telegram' ? 'Telegram' : 'Web' }}
              </span>
            </div>
            <p class="text-[11px] text-slate-500">
              {{ item.label }}
            </p>
          </div>
        </div>

        <div class="text-right shrink-0">
          <p class="text-xs font-bold text-slate-900">
            Rp {{ item.nominal.toLocaleString('id-ID') }}
          </p>
          <div class="flex items-center justify-end gap-1.5 mt-0.5">
            <span v-if="item.bukti_bayar_url" class="inline-flex items-center text-[10px] text-emerald-600 font-medium">
              <Paperclip class="w-3 h-3 mr-0.5" /> Bukti
            </span>
            <span class="text-[10px] text-slate-400">{{ formatRelativeTime(item.timestamp) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ArrowUpRight, Send, Globe, Paperclip } from 'lucide-vue-next';
import { useFinanceStore } from '@/stores/financeStore';
import { useStudentStore } from '@/stores/studentStore';

interface ActivityItem {
  id: string;
  siswa_id: string;
  type: 'spp' | 'tahunan';
  label: string;
  nominal: number;
  metode_input: 'web' | 'telegram';
  bukti_bayar_url?: string;
  timestamp: string;
}

const financeStore = useFinanceStore();
const studentStore = useStudentStore();

const recentItems = computed<ActivityItem[]>(() => {
  const sppItems: ActivityItem[] = financeStore.sppList.map(s => ({
    id: s.id,
    siswa_id: s.siswa_id,
    type: 'spp',
    label: `SPP Bulan ${s.bulan} ${s.tahun}`,
    nominal: Number(s.nominal || 0),
    metode_input: s.metode_input,
    bukti_bayar_url: s.bukti_bayar_url,
    timestamp: s.created_at || new Date().toISOString()
  }));

  const terminItems: ActivityItem[] = financeStore.terminList.map(t => {
    const pos = financeStore.posList.find(p => p.id === t.pos_id);
    return {
      id: t.id,
      siswa_id: pos?.siswa_id || '',
      type: 'tahunan',
      label: `Iuran Tahunan Termin ke-${t.termin_ke}`,
      nominal: Number(t.nominal || 0),
      metode_input: 'web',
      bukti_bayar_url: t.bukti_bayar_url,
      timestamp: t.tanggal_bayar || t.created_at || new Date().toISOString()
    };
  });

  const combined = [...sppItems, ...terminItems];
  combined.sort((a, b) => {
    const dateA = new Date(a.timestamp).getTime();
    const dateB = new Date(b.timestamp).getTime();
    return dateB - dateA;
  });

  return combined.slice(0, 5);
});

function getStudentName(siswaId: string) {
  const s = studentStore.students.find(st => st.id === siswaId);
  return s ? `${s.nama_lengkap} (${s.kelas})` : 'Siswa TK';
}

function formatRelativeTime(d?: string) {
  if (!d) return 'Baru saja';
  const diffMinutes = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (diffMinutes < 60) return `${diffMinutes}m lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}j lalu`;
  return `${Math.floor(diffHours / 24)}h lalu`;
}
</script>
