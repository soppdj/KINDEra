<template>
  <header class="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between">
    <!-- Left Section: Mobile Menu & Breadcrumb/Title -->
    <div class="flex items-center gap-3">
      <button 
        @click="$emit('toggle-sidebar')" 
        class="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
      >
        <Menu class="w-5 h-5" />
      </button>

      <div class="flex items-center gap-2">
        <span class="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
          Montessori Executive
        </span>
        <span class="text-xs text-slate-400 hidden sm:inline">•</span>
        <span class="text-xs font-medium text-slate-600 hidden sm:inline">
          {{ settingsStore.settings.nama_sekolah }}
        </span>
      </div>
    </div>

    <!-- Right Section: Cmd+K, Telegram Bot indicator, Lock Button, Profile -->
    <div class="flex items-center gap-2 sm:gap-3">
      <!-- Command Palette Trigger Button -->
      <button 
        @click="$emit('open-palette')" 
        type="button"
        class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-800 hover:border-slate-300 text-xs transition-all shadow-xs"
      >
        <Search class="w-3.5 h-3.5" />
        <span>Pencarian cepat...</span>
        <kbd class="ml-2 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-white border border-slate-200 rounded">
          ⌘K
        </kbd>
      </button>

      <!-- Telegram Bot Status Pill -->
      <div 
        class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 border border-emerald-200/80 text-emerald-800"
        title="Bot Telegram terhubung untuk pencatatan otomatis"
      >
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <Send class="w-3 h-3 text-emerald-600" />
        <span>Telegram Sync</span>
      </div>

      <!-- Quick Lock / Logout Button -->
      <button 
        @click="lockNow" 
        type="button" 
        title="Kunci Sesi / Keluar ke Halaman Login PIN"
        class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-slate-200 hover:border-rose-200"
      >
        <Lock class="w-3.5 h-3.5" />
        <span class="hidden sm:inline text-[11px]">Kunci</span>
      </button>

      <!-- Principal Profile Pill (dengan Foto Profil jika ada) -->
      <router-link to="/settings" class="pl-2 border-l border-slate-200 flex items-center gap-2.5 group">
        <div class="relative">
          <img 
            v-if="settingsStore.settings.foto_kepsek_url" 
            :src="settingsStore.settings.foto_kepsek_url" 
            alt="Foto Profil Kepala Sekolah" 
            class="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-xs group-hover:ring-2 group-hover:ring-emerald-500 transition-all"
          />
          <div 
            v-else 
            class="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-xs group-hover:ring-2 group-hover:ring-emerald-500 transition-all"
          >
            SA
          </div>
          <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>

        <div class="hidden xl:block text-left">
          <p class="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition-colors leading-tight">
            {{ settingsStore.settings.nama_kepsek }}
          </p>
          <p class="text-[10px] text-slate-500 leading-tight">Kepala Sekolah</p>
        </div>
      </router-link>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Menu, Search, Lock, Send } from 'lucide-vue-next';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePinLock } from '@/composables/usePinLock';

defineEmits<{
  (e: 'toggle-sidebar'): void;
  (e: 'open-palette'): void;
}>();

const settingsStore = useSettingsStore();
const { lockNow } = usePinLock();
</script>
