<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-sm font-bold text-slate-900">Riwayat Catatan Supervisi Kepala Sekolah</h3>
        <p class="text-xs text-slate-500">Log keputusan manajerial dan catatan perbaikan pembelajaran</p>
      </div>
      <span class="text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-lg border border-slate-200">
        {{ journalStore.journals.length }} Catatan
      </span>
    </div>

    <div v-if="journalStore.journals.length === 0" class="py-12 text-center bg-white rounded-xl border border-slate-200">
      <BookOpen class="w-10 h-10 mx-auto text-slate-300 mb-2" />
      <p class="text-xs font-bold text-slate-700">Belum ada catatan jurnal</p>
      <p class="text-[11px] text-slate-400">Gunakan formulir di atas untuk mencatat temuan supervisi harian.</p>
    </div>

    <div v-else class="space-y-3">
      <div 
        v-for="j in journalStore.journals" 
        :key="j.id"
        class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 hover:border-slate-300 transition-colors"
      >
        <!-- Header -->
        <div class="flex items-center justify-between pb-2 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <span 
              class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
              :class="getCategoryClass(j.kategori)"
            >
              {{ j.kategori }}
            </span>
            <span class="text-xs text-slate-400">•</span>
            <span class="text-xs font-medium text-slate-600">{{ formatTanggal(j.tanggal) }}</span>
          </div>

          <button 
            @click="journalStore.deleteJournal(j.id)" 
            type="button" 
            title="Hapus Catatan"
            class="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- 3 Blocks Display -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
          <div class="p-2.5 rounded-lg bg-amber-50/40 border border-amber-100">
            <span class="block text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-1">1. Temuan Lapangan</span>
            <p class="text-slate-800">{{ j.temuan_lapangan }}</p>
          </div>

          <div class="p-2.5 rounded-lg bg-indigo-50/40 border border-indigo-100">
            <span class="block text-[10px] font-bold text-indigo-800 uppercase tracking-wider mb-1">2. Keputusan & Tindakan</span>
            <p class="text-slate-800">{{ j.keputusan_tindakan }}</p>
          </div>

          <div class="p-2.5 rounded-lg bg-emerald-50/40 border border-emerald-100">
            <span class="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">3. Tindak Lanjut Besok</span>
            <p class="text-slate-800 italic">{{ j.tindak_lanjut_besok || '-' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, Trash2 } from 'lucide-vue-next';
import { useJournalStore, type JournalKategori } from '@/stores/journalStore';

const journalStore = useJournalStore();

function formatTanggal(t: string) {
  if (!t) return '-';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date(t));
}

function getCategoryClass(kat: JournalKategori) {
  switch (kat) {
    case 'Manajerial':
      return 'bg-purple-50 text-purple-700 border border-purple-200';
    case 'Supervisi Guru / Montessori':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Kesiswaan':
      return 'bg-sky-50 text-sky-700 border border-sky-200';
    case 'Sarpras & APE':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}
</script>
