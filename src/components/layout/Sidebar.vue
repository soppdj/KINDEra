<template>
  <aside 
    class="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 transition-all z-40 select-none"
  >
    <!-- Brand / Header -->
    <div>
      <div class="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <!-- Relevant Logo -->
          <AppLogo size="sm" />
          
          <div>
            <!-- KIND hitam, Era hijau -->
            <span class="font-black text-base tracking-tight block leading-none">
              <span class="text-slate-900">KIND</span><span class="text-emerald-600">Era</span>
            </span>
            <span class="text-[10px] text-slate-500 font-medium tracking-tight block leading-tight mt-0.5">
              Kendali Sekolah Tersistem
            </span>
          </div>
        </div>

        <button 
          v-if="isMobile" 
          @click="$emit('close-sidebar')" 
          class="lg:hidden p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Navigation links -->
      <nav class="p-3 space-y-1">
        <p class="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Menu Utama
        </p>

        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          @click="handleNavClick"
          class="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group"
          :class="[
            $route.path === item.path 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          ]"
        >
          <div class="flex items-center gap-3">
            <component 
              :is="item.icon" 
              class="w-4 h-4 transition-colors"
              :class="[
                $route.path === item.path ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'
              ]" 
            />
            <span>{{ item.label }}</span>
          </div>

          <span 
            v-if="item.badge" 
            class="px-1.5 py-0.5 text-[10px] rounded-full font-semibold"
            :class="[
              $route.path === item.path ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-700'
            ]"
          >
            {{ item.badge }}
          </span>
        </router-link>
      </nav>
    </div>

    <!-- Bottom Telegram Snippet -->
    <div class="p-4 border-t border-slate-200 bg-slate-50/60 m-3 rounded-xl border">
      <div class="flex items-center gap-2 mb-1.5 text-slate-800">
        <Send class="w-3.5 h-3.5 text-emerald-600" />
        <span class="text-xs font-bold">Bot Telegram Pribadi</span>
      </div>
      <p class="text-[11px] text-slate-500 leading-relaxed">
        Ketik di Telegram untuk catat instan:
      </p>
      <code class="block mt-1.5 p-1.5 bg-white rounded border border-slate-200 font-mono text-[10px] text-emerald-800 break-all select-all">
        spp, rayyan, juli, 450000
      </code>
      <p class="text-[9px] text-slate-400 mt-1.5">
        Otomatis match nama & upload bukti transfer.
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  GitPullRequest, 
  BookOpen, 
  FileText, 
  Settings, 
  Send,
  X,
  Calendar,
  History,
  Mail
} from 'lucide-vue-next';
import AppLogo from '@/components/common/AppLogo.vue';

defineProps<{
  isMobile?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close-sidebar'): void;
}>();

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Agenda', path: '/agenda', icon: Calendar },
  { label: 'Data Siswa', path: '/students', icon: Users },
  { label: 'SPP & Iuran Tahunan', path: '/finance', icon: CreditCard },
  { label: 'PPDB', path: '/ppdb', icon: GitPullRequest, badge: '50 Kuota' },
  { label: 'Supervisi', path: '/supervisi', icon: BookOpen },
  { label: 'History', path: '/history', icon: History },
  { label: 'Laporan', path: '/reports', icon: FileText },
  { label: 'Surat Otomatis', path: '/surat-otomatis', icon: Mail },
  { label: 'Pengaturan', path: '/settings', icon: Settings },
];

function handleNavClick() {
  emit('close-sidebar');
}
</script>
