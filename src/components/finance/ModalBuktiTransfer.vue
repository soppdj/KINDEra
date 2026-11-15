<template>
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    @click.self="close"
  >
    <div class="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Bukti Transfer Pembayaran</h3>
          <p class="text-xs text-slate-500">{{ title || 'Dokumen transaksi terverifikasi' }}</p>
        </div>
        <button @click="close" class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="p-5 flex flex-col items-center justify-center bg-slate-50 min-h-[260px]">
        <img 
          v-if="imageUrl" 
          :src="imageUrl" 
          alt="Bukti Transfer" 
          class="max-h-[380px] w-auto object-contain rounded-lg border border-slate-200 shadow-xs" 
        />
        <div v-else class="text-center py-12 text-slate-400">
          <FileQuestion class="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <p class="text-xs">Gambar bukti pembayaran tidak tersedia</p>
        </div>
      </div>

      <div class="px-5 py-3 bg-white border-t border-slate-100 flex justify-between items-center text-xs">
        <span class="text-slate-400">Tersimpan di Supabase Storage 'receipts'</span>
        <button 
          @click="close" 
          type="button"
          class="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
        >
          Tutup
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { X, FileQuestion } from 'lucide-vue-next';

const props = defineProps<{
  modelValue: boolean;
  imageUrl?: string;
  title?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

function close() {
  isOpen.value = false;
}
</script>
