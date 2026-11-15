<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/40 backdrop-blur-sm"
    @click.self="close"
  >
    <div class="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
      <!-- Search Input -->
      <div class="flex items-center px-4 border-b border-slate-100 bg-slate-50/50">
        <Search class="w-4 h-4 text-slate-400 mr-3" />
        <input 
          ref="inputRef"
          v-model="query" 
          type="text" 
          placeholder="Ketik perintah atau cari menu... (contoh: SPP, Siswa, Jurnal, Kunci, Pengaturan)"
          class="w-full py-3.5 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          @keydown.down.prevent="navigateHighlight(1)"
          @keydown.up.prevent="navigateHighlight(-1)"
          @keydown.enter.prevent="selectHighlighted"
          @keydown.esc.prevent="close"
        />
        <kbd class="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-slate-200/60 rounded">ESC</kbd>
      </div>

      <!-- Command List -->
      <div class="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100">
        <div v-if="filteredItems.length === 0" class="py-8 text-center text-xs text-slate-400">
          Tidak ada perintah yang cocok dengan "{{ query }}"
        </div>

        <div v-else class="space-y-1">
          <button
            v-for="(item, index) in filteredItems"
            :key="item.id"
            @click="executeItem(item)"
            @mouseenter="highlightedIndex = index"
            type="button"
            class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-colors"
            :class="[
              highlightedIndex === index 
                ? 'bg-emerald-50 text-emerald-900 font-medium' 
                : 'text-slate-700 hover:bg-slate-50'
            ]"
          >
            <div class="flex items-center gap-2.5">
              <component :is="item.icon" class="w-4 h-4 text-slate-500" :class="{ 'text-emerald-700': highlightedIndex === index }" />
              <div>
                <p class="text-slate-800">{{ item.title }}</p>
                <p class="text-[10px] text-slate-400 font-normal">{{ item.desc }}</p>
              </div>
            </div>
            <span class="text-[10px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-slate-100">
              {{ item.category }}
            </span>
          </button>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <div class="flex items-center gap-2">
          <span>Gunakan <kbd class="px-1 bg-slate-200 rounded text-[10px]">↑</kbd> <kbd class="px-1 bg-slate-200 rounded text-[10px]">↓</kbd> untuk memilih</span>
          <span>•</span>
          <span><kbd class="px-1 bg-slate-200 rounded text-[10px]">↵</kbd> jalankan</span>
        </div>
        <div class="font-bold flex items-center gap-0.5">
          <span class="text-slate-900">KIND</span><span class="text-emerald-600">Era</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { 
  Search, 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  GitPullRequest, 
  BookOpen, 
  FileText, 
  Settings, 
  Lock, 
  FileSpreadsheet,
  Calendar,
  History,
  Mail
} from 'lucide-vue-next';
import { usePinLock } from '@/composables/usePinLock';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'open-spp-modal'): void;
  (e: 'open-import-modal'): void;
}>();

const router = useRouter();
const { lockNow } = usePinLock();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const query = ref('');
const highlightedIndex = ref(0);
const inputRef = ref<HTMLInputElement | null>(null);

const items = [
  {
    id: 'nav-dash',
    title: 'Dashboard',
    desc: 'Metrik utama keuangan, chart 3D target, & log terkini',
    category: 'Navigasi',
    icon: LayoutDashboard,
    action: () => router.push('/')
  },
  {
    id: 'nav-agenda',
    title: 'Agenda',
    desc: 'Kalender jadwal supervisi, rapat yayasan, & parenting',
    category: 'Navigasi',
    icon: Calendar,
    action: () => router.push('/agenda')
  },
  {
    id: 'nav-students',
    title: 'Data Siswa',
    desc: 'Daftar murid Montessori, profil detail, & kontak wali',
    category: 'Navigasi',
    icon: Users,
    action: () => router.push('/students')
  },
  {
    id: 'nav-finance',
    title: 'SPP & Iuran Tahunan',
    desc: 'Monitoring pembayaran bulanan dan termin DSP',
    category: 'Navigasi',
    icon: CreditCard,
    action: () => router.push('/finance')
  },
  {
    id: 'nav-ppdb',
    title: 'PPDB',
    desc: 'Funnel calon murid baru & keterisian 50 kuota',
    category: 'Navigasi',
    icon: GitPullRequest,
    action: () => router.push('/ppdb')
  },
  {
    id: 'nav-supervisi',
    title: 'Supervisi',
    desc: 'Catat temuan lapangan, tindakan, & tindak lanjut supervisi harian',
    category: 'Navigasi',
    icon: BookOpen,
    action: () => router.push('/supervisi')
  },
  {
    id: 'nav-history',
    title: 'History',
    desc: 'Audit trail & rekam jejak aktivitas sistem secara terpusat',
    category: 'Navigasi',
    icon: History,
    action: () => router.push('/history')
  },
  {
    id: 'nav-report',
    title: 'Laporan',
    desc: 'Ekspor PDF eksekutif resmi 1 halaman A4 tanpa NIP',
    category: 'Laporan',
    icon: FileText,
    action: () => router.push('/reports')
  },
  {
    id: 'nav-surat',
    title: 'Surat Otomatis',
    desc: 'Generator surat keterangan aktif, SPP, & undangan resmi',
    category: 'Navigasi',
    icon: Mail,
    action: () => router.push('/surat-otomatis')
  },
  {
    id: 'nav-settings',
    title: 'Pengaturan',
    desc: 'Kelola identitas TK Montessori, profil kepala sekolah, bot Telegram, & PIN',
    category: 'Sistem',
    icon: Settings,
    action: () => router.push('/settings')
  },
  {
    id: 'act-import',
    title: 'Import Siswa Massal (Excel)',
    desc: 'Upload file .xlsx / .csv via SheetJS',
    category: 'Aksi Cepat',
    icon: FileSpreadsheet,
    action: () => {
      router.push('/students');
      emit('open-import-modal');
    }
  },
  {
    id: 'act-lock',
    title: 'Kunci Layar Sekarang (PIN Lock)',
    desc: 'Amankan sesi eksekutif saat meninggalkan meja',
    category: 'Keamanan',
    icon: Lock,
    action: () => lockNow()
  }
];

const filteredItems = computed(() => {
  if (!query.value.trim()) return items;
  const q = query.value.toLowerCase();
  return items.filter(i => 
    i.title.toLowerCase().includes(q) || 
    i.desc.toLowerCase().includes(q) || 
    i.category.toLowerCase().includes(q)
  );
});

watch(filteredItems, () => {
  highlightedIndex.value = 0;
});

watch(isOpen, (open) => {
  if (open) {
    query.value = '';
    highlightedIndex.value = 0;
    nextTick(() => {
      inputRef.value?.focus();
    });
  }
});

function close() {
  isOpen.value = false;
}

function navigateHighlight(direction: number) {
  const max = filteredItems.value.length;
  if (max === 0) return;
  highlightedIndex.value = (highlightedIndex.value + direction + max) % max;
}

function selectHighlighted() {
  if (filteredItems.value[highlightedIndex.value]) {
    executeItem(filteredItems.value[highlightedIndex.value]);
  }
}

function executeItem(item: any) {
  close();
  item.action();
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    isOpen.value = !isOpen.value;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});
</script>
