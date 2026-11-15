<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200">
            Audit Trail Eksekutif
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-semibold text-slate-600">Aktivitas Terpusat</span>
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900 mt-1">History Aktivitas Sistem</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Rekam jejak seluruh transaksi finansial, sinkronisasi bot Telegram, pendaftaran siswa, dan log supervisi
        </p>
      </div>

      <div class="flex items-center gap-2">
        <span class="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
          {{ filteredLogs.length }} Catatan Aktivitas
        </span>
      </div>
    </div>

    <!-- Filters, Date Range & Search -->
    <div class="bg-white p-4 rounded-xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
      <!-- Category Pills -->
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <button
          v-for="cat in categories"
          :key="cat.value"
          @click="activeCategory = cat.value"
          class="px-3 py-1.5 rounded-lg font-semibold transition-all"
          :class="[
            activeCategory === cat.value
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          ]"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Date Range Filter & Search -->
      <div class="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <!-- Date Filter Controls -->
        <div class="flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1 rounded-lg">
          <Calendar class="w-3.5 h-3.5 text-slate-500 ml-1.5 shrink-0" />
          <select 
            v-model="datePreset" 
            class="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none pr-1 cursor-pointer"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="7days">7 Hari Terakhir</option>
            <option value="30days">30 Hari Terakhir</option>
            <option value="custom">Pilih Tanggal</option>
          </select>

          <!-- Custom Date Range Inputs -->
          <div v-if="datePreset === 'custom'" class="flex items-center gap-1 pl-1 border-l border-slate-200">
            <input 
              v-model="startDate" 
              type="date" 
              class="px-1.5 py-0.5 text-[11px] bg-white border border-slate-200 rounded text-slate-700 focus:outline-none"
              title="Tanggal Awal"
            />
            <span class="text-slate-400 text-xs">-</span>
            <input 
              v-model="endDate" 
              type="date" 
              class="px-1.5 py-0.5 text-[11px] bg-white border border-slate-200 rounded text-slate-700 focus:outline-none"
              title="Tanggal Akhir"
            />
          </div>
        </div>

        <!-- Search Bar -->
        <div class="relative w-full sm:w-56">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Cari aktivitas..."
            class="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>
    </div>

    <!-- Timeline List -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="divide-y divide-slate-100">
        <div 
          v-for="log in filteredLogs" 
          :key="log.id"
          class="p-4 sm:p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors"
        >
          <!-- Category Icon Badge -->
          <div 
            class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
            :class="getIconBoxClass(log.channel)"
          >
            <component :is="log.icon" class="w-5 h-5" />
          </div>

          <!-- Content Details -->
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  :class="getChannelTagClass(log.channel)"
                >
                  {{ log.channel }}
                </span>
                <span class="text-xs font-bold text-slate-900">{{ log.title }}</span>
              </div>

              <span class="text-[11px] text-slate-400 font-mono">{{ log.timeFormatted }}</span>
            </div>

            <p class="text-xs text-slate-600 mt-1 leading-relaxed">
              {{ log.desc }}
            </p>

            <div v-if="log.meta" class="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-medium">
                {{ log.meta }}
              </span>
              <span v-if="log.amount" class="font-bold text-emerald-700">
                Rp {{ log.amount.toLocaleString('id-ID') }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="filteredLogs.length === 0" class="py-12 text-center text-slate-400 text-xs">
          Tidak ada riwayat aktivitas yang sesuai filter.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Search, Send, CreditCard, Users, BookOpen, Calendar } from 'lucide-vue-next';
import { useFinanceStore } from '@/stores/financeStore';
import { useStudentStore } from '@/stores/studentStore';
import { useJournalStore } from '@/stores/journalStore';
import { usePpdbStore } from '@/stores/ppdbStore';
import { useAgendaStore } from '@/stores/agendaStore';

const financeStore = useFinanceStore();
const studentStore = useStudentStore();
const journalStore = useJournalStore();
const ppdbStore = usePpdbStore();
const agendaStore = useAgendaStore();

const activeCategory = ref('all');
const searchQuery = ref('');
const datePreset = ref<'all' | 'today' | '7days' | '30days' | 'custom'>('all');
const startDate = ref('');
const endDate = ref('');

const categories = [
  { label: 'Semua', value: 'all' },
  { label: 'Keuangan', value: 'Keuangan' },
  { label: 'Telegram Bot', value: 'Telegram Bot' },
  { label: 'Kesiswaan & PPDB', value: 'Kesiswaan' },
  { label: 'Supervisi Jurnal', value: 'Supervisi' },
  { label: 'Agenda', value: 'Agenda' }
];

interface LogEntry {
  id: string;
  category: 'Keuangan' | 'Telegram Bot' | 'Kesiswaan' | 'Supervisi' | 'Agenda';
  channel: string;
  title: string;
  desc: string;
  meta?: string;
  amount?: number;
  timestamp: number;
  timeFormatted: string;
  icon: any;
}

const allLogs = computed<LogEntry[]>(() => {
  const logs: LogEntry[] = [];

  // Finance SPP logs
  financeStore.sppList.forEach(s => {
    const student = studentStore.students.find(st => st.id === s.siswa_id);
    const date = s.created_at ? new Date(s.created_at) : new Date();
    logs.push({
      id: 'spp-' + s.id,
      category: s.metode_input === 'telegram' ? 'Telegram Bot' : 'Keuangan',
      channel: s.metode_input === 'telegram' ? 'Telegram Bot' : 'Web Kasir',
      title: `Pencatatan SPP ${s.bulan} ${s.tahun}`,
      desc: `Pembayaran SPP atas nama ${student?.nama_lengkap || 'Siswa'} (${student?.kelas || '-'}).`,
      meta: `Status: ${s.status}`,
      amount: Number(s.nominal || 0),
      timestamp: date.getTime(),
      timeFormatted: formatDate(date),
      icon: s.metode_input === 'telegram' ? Send : CreditCard
    });
  });

  // Finance Termin logs
  financeStore.terminList.forEach(t => {
    const pos = financeStore.posList.find(p => p.id === t.pos_id);
    const student = studentStore.students.find(st => st.id === pos?.siswa_id);
    const date = t.tanggal_bayar ? new Date(t.tanggal_bayar) : new Date();
    logs.push({
      id: 'term-' + t.id,
      category: 'Keuangan',
      channel: 'Web Kasir',
      title: `Cicilan Iuran Tahunan Termin ke-${t.termin_ke}`,
      desc: `Penerimaan cicilan DSP atas nama ${student?.nama_lengkap || 'Siswa'}. Catatan: ${t.catatan || 'Sesuai jadwal'}`,
      amount: Number(t.nominal || 0),
      timestamp: date.getTime(),
      timeFormatted: formatDate(date),
      icon: CreditCard
    });
  });

  // Student logs
  studentStore.students.forEach(s => {
    logs.push({
      id: 'std-' + s.id,
      category: 'Kesiswaan',
      channel: 'Sistem Kesiswaan',
      title: `Data Siswa Aktif: ${s.nama_lengkap}`,
      desc: `Terdaftar di kelas ${s.kelas} dengan NIS: ${s.nis}. Wali murid: ${s.nama_wali || '-'}.`,
      meta: `Kontak: ${s.kontak_wali || '-'}`,
      timestamp: Date.now() - 3600000 * 24 * 7,
      timeFormatted: '7 hari lalu',
      icon: Users
    });
  });

  // PPDB applicants
  ppdbStore.applicants.forEach(p => {
    logs.push({
      id: 'ppdb-' + p.id,
      category: 'Kesiswaan',
      channel: 'PPDB 2026/2027',
      title: `Progres Calon Siswa: ${p.nama_calon}`,
      desc: `Tahapan saat ini: ${p.status_tahap.toUpperCase()}. ${p.catatan_observasi ? 'Catatan: ' + p.catatan_observasi : ''}`,
      timestamp: Date.now() - 3600000 * 24 * 3,
      timeFormatted: '3 hari lalu',
      icon: Users
    });
  });

  // Journal logs
  journalStore.journals.forEach(j => {
    const date = j.tanggal ? new Date(j.tanggal) : new Date();
    logs.push({
      id: 'jrn-' + j.id,
      category: 'Supervisi',
      channel: 'Jurnal Kepala Sekolah',
      title: `Catatan Supervisi: ${j.kategori}`,
      desc: `Temuan: "${j.temuan_lapangan}" • Keputusan: "${j.keputusan_tindakan}"`,
      meta: j.tindak_lanjut_besok ? `Tindak lanjut: ${j.tindak_lanjut_besok}` : undefined,
      timestamp: date.getTime(),
      timeFormatted: formatDate(date),
      icon: BookOpen
    });
  });

  // Agenda logs
  agendaStore.agendaList.forEach(a => {
    const date = a.tanggal ? new Date(a.tanggal + (a.waktu ? 'T' + a.waktu : '')) : new Date();
    logs.push({
      id: 'agenda-' + a.id,
      category: 'Agenda',
      channel: 'Agenda Kepsek',
      title: `Agenda: ${a.judul}`,
      desc: `Waktu: ${a.waktu || 'Fleksibel'} • Lokasi: ${a.lokasi || '-'}. ${a.keterangan ? 'Keterangan: ' + a.keterangan : ''}`,
      meta: `Kategori: ${a.kategori} • Status: ${a.status}`,
      timestamp: date.getTime(),
      timeFormatted: formatDate(date),
      icon: Calendar
    });
  });

  return logs.sort((a, b) => b.timestamp - a.timestamp);
});

const filteredLogs = computed(() => {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  return allLogs.value.filter(item => {
    const matchCat = activeCategory.value === 'all' || item.category === activeCategory.value;

    const q = searchQuery.value.toLowerCase().trim();
    const matchQuery = !q || 
      item.title.toLowerCase().includes(q) || 
      item.desc.toLowerCase().includes(q) || 
      item.channel.toLowerCase().includes(q);

    // Date range filter
    let matchDate = true;
    if (datePreset.value === 'today') {
      const todayStr = new Date().toISOString().split('T')[0];
      const itemStr = new Date(item.timestamp).toISOString().split('T')[0];
      matchDate = todayStr === itemStr;
    } else if (datePreset.value === '7days') {
      matchDate = item.timestamp >= now - 7 * dayMs;
    } else if (datePreset.value === '30days') {
      matchDate = item.timestamp >= now - 30 * dayMs;
    } else if (datePreset.value === 'custom') {
      if (startDate.value) {
        const startMs = new Date(startDate.value + 'T00:00:00').getTime();
        if (item.timestamp < startMs) matchDate = false;
      }
      if (endDate.value) {
        const endMs = new Date(endDate.value + 'T23:59:59').getTime();
        if (item.timestamp > endMs) matchDate = false;
      }
    }

    return matchCat && matchQuery && matchDate;
  });
});

function formatDate(d: Date) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
}

function getIconBoxClass(channel: string) {
  if (channel.includes('Telegram')) {
    return 'bg-sky-50 text-sky-600 border-sky-200';
  } else if (channel.includes('Kasir') || channel.includes('Keuangan')) {
    return 'bg-emerald-50 text-emerald-600 border-emerald-200';
  } else if (channel.includes('Jurnal') || channel.includes('Supervisi')) {
    return 'bg-indigo-50 text-indigo-600 border-indigo-200';
  } else if (channel.includes('Agenda')) {
    return 'bg-amber-50 text-amber-600 border-amber-200';
  }
  return 'bg-slate-50 text-slate-700 border-slate-200';
}

function getChannelTagClass(channel: string) {
  if (channel.includes('Telegram')) {
    return 'bg-sky-100 text-sky-800';
  } else if (channel.includes('Kasir') || channel.includes('Keuangan')) {
    return 'bg-emerald-100 text-emerald-800';
  } else if (channel.includes('Jurnal') || channel.includes('Supervisi')) {
    return 'bg-indigo-100 text-indigo-800';
  } else if (channel.includes('Agenda')) {
    return 'bg-amber-100 text-amber-800';
  }
  return 'bg-slate-100 text-slate-700';
}
</script>
