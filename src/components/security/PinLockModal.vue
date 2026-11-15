<template>
  <div 
    v-if="isLocked" 
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-lg p-4 animate-in fade-in duration-300"
  >
    <!-- Background subtle gradient ambient circles -->
    <div class="absolute -top-32 -left-32 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-md rounded-3xl bg-white border border-slate-200/90 shadow-2xl p-6 sm:p-8 text-center relative z-10 overflow-hidden">
      <!-- App Brand & Logo -->
      <div class="flex flex-col items-center">
        <AppLogo size="lg" class="shadow-md" />

        <div class="mt-3 flex items-center gap-1 leading-none">
          <span class="text-2xl font-black tracking-tight text-slate-900">KIND</span><span class="text-2xl font-black tracking-tight text-emerald-600">Era</span>
        </div>
        <p class="text-[11px] font-medium text-slate-400 tracking-wider uppercase mt-1">
          {{ settingsStore.settings.tagline || 'Kendali Sekolah Tersistem' }}
        </p>
      </div>

      <!-- School & Principal Badge -->
      <div class="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-3 text-left">
        <div class="relative">
          <img 
            v-if="settingsStore.settings.foto_kepsek_url" 
            :src="settingsStore.settings.foto_kepsek_url" 
            alt="Kepala Sekolah" 
            class="w-11 h-11 rounded-xl object-cover border border-slate-200 shadow-xs"
          />
          <div 
            v-else 
            class="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs"
          >
            SA
          </div>
          <span class="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>

        <div class="min-w-0 flex-1">
          <span class="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200/70">
            Akses Eksekutif
          </span>
          <h3 class="text-xs font-bold text-slate-900 truncate mt-0.5">
            {{ settingsStore.settings.nama_kepsek }}
          </h3>
          <p class="text-[10px] text-slate-500 truncate">
            {{ settingsStore.settings.nama_sekolah }}
          </p>
        </div>
      </div>

      <!-- Instruction -->
      <div class="mt-5">
        <p class="text-xs font-semibold text-slate-700">Masukkan PIN Keamanan</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Ketik 6 digit PIN yang telah disetting</p>
      </div>

      <!-- PIN Masked Dots -->
      <div 
        class="flex justify-center items-center gap-3 my-5"
        :class="{ 'animate-shake': hasError }"
      >
        <div 
          v-for="idx in 6" 
          :key="idx" 
          class="w-4 h-4 rounded-full transition-all duration-150 border flex items-center justify-center"
          :class="[
            hasError 
              ? 'bg-rose-500 border-rose-500 scale-110'
              : pinInput.length >= idx 
                ? 'bg-emerald-600 border-emerald-600 scale-110 shadow-sm shadow-emerald-200' 
                : 'bg-slate-100 border-slate-300'
          ]"
        >
          <span v-if="pinInput.length >= idx && showDigits" class="text-[9px] font-bold text-white leading-none">
            {{ pinInput[idx - 1] }}
          </span>
        </div>
      </div>

      <!-- Error message -->
      <div class="h-5 flex items-center justify-center">
        <p v-if="hasError" class="text-xs font-semibold text-rose-600 animate-in fade-in">
          PIN salah. Masukkan PIN yang sudah disetting.
        </p>
      </div>

      <!-- Keypad -->
      <div class="grid grid-cols-3 gap-2 max-w-[260px] mx-auto mt-2">
        <button 
          v-for="digit in [1, 2, 3, 4, 5, 6, 7, 8, 9]" 
          :key="digit"
          @click="appendDigit(String(digit))"
          type="button"
          class="h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-base transition-all border border-slate-200/80 active:scale-95 shadow-2xs"
        >
          {{ digit }}
        </button>

        <button 
          @click="clearPin"
          type="button"
          class="h-12 rounded-2xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
        >
          Hapus
        </button>

        <button 
          @click="appendDigit('0')"
          type="button"
          class="h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-base transition-all border border-slate-200/80 active:scale-95 shadow-2xs"
        >
          0
        </button>

        <button 
          @click="backspace"
          type="button"
          class="h-12 rounded-2xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
        >
          <Delete class="w-5 h-5" />
        </button>
      </div>

      <!-- Footer Info -->
      <div class="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <button 
          @click="showDigits = !showDigits" 
          type="button"
          class="hover:text-slate-600 transition-colors flex items-center gap-1"
        >
          <Eye v-if="!showDigits" class="w-3.5 h-3.5" />
          <EyeOff v-else class="w-3.5 h-3.5" />
          <span>{{ showDigits ? 'Sembunyikan' : 'Perlihatkan' }}</span>
        </button>

        <span class="font-mono text-[10px]">PIN Default: 123456</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Delete, Eye, EyeOff } from 'lucide-vue-next';
import { usePinLock } from '@/composables/usePinLock';
import { useSettingsStore } from '@/stores/settingsStore';
import AppLogo from '@/components/common/AppLogo.vue';

const { isLocked, unlock } = usePinLock();
const settingsStore = useSettingsStore();

const pinInput = ref('');
const hasError = ref(false);
const showDigits = ref(false);

function appendDigit(digit: string) {
  if (pinInput.value.length < 6) {
    pinInput.value += digit;
    hasError.value = false;

    if (pinInput.value.length === 6) {
      submitPin();
    }
  }
}

function backspace() {
  pinInput.value = pinInput.value.slice(0, -1);
  hasError.value = false;
}

function clearPin() {
  pinInput.value = '';
  hasError.value = false;
}

function submitPin() {
  // Checks dynamically against the set pin (from settingsStore or localStorage)
  const currentSetPin = settingsStore.settings.pin_hash || localStorage.getItem('kindera_pin_code') || '123456';
  
  if (pinInput.value === currentSetPin) {
    unlock(pinInput.value);
    pinInput.value = '';
    hasError.value = false;
  } else {
    hasError.value = true;
    setTimeout(() => {
      pinInput.value = '';
      hasError.value = false;
    }, 600);
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (!isLocked.value) return;
  if (/^[0-9]$/.test(e.key)) {
    appendDigit(e.key);
  } else if (e.key === 'Backspace') {
    backspace();
  } else if (e.key === 'Escape') {
    clearPin();
  } else if (e.key === 'Enter' && pinInput.value.length === 6) {
    submitPin();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>
