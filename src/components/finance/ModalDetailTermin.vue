<template>
  <div 
    v-if="isOpen && pos" 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    @click.self="close"
  >
    <div class="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Rincian Iuran Tahunan
          </span>
          <h3 class="text-base font-bold text-slate-900 mt-1">{{ studentName }}</h3>
          <p class="text-xs text-slate-500">{{ pos.nama_pos }} • TA {{ pos.tahun_ajaran }}</p>
        </div>
        <button @click="close" class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Financial Summary Bar -->
      <div class="px-6 py-3 bg-slate-50 border-b border-slate-100 grid grid-cols-3 gap-3 text-center">
        <div>
          <p class="text-[10px] text-slate-500 font-medium uppercase">Target Pos</p>
          <p class="text-xs sm:text-sm font-bold text-slate-800">Rp {{ Number(pos.target_nominal).toLocaleString('id-ID') }}</p>
        </div>
        <div>
          <p class="text-[10px] text-slate-500 font-medium uppercase">Total Masuk</p>
          <p class="text-xs sm:text-sm font-bold text-emerald-700">Rp {{ totalMasuk.toLocaleString('id-ID') }}</p>
        </div>
        <div>
          <p class="text-[10px] text-slate-500 font-medium uppercase">Sisa Tagihan</p>
          <p class="text-xs sm:text-sm font-bold text-rose-600">Rp {{ sisaTagihan.toLocaleString('id-ID') }}</p>
        </div>
      </div>

      <!-- Installments List -->
      <div class="p-6 overflow-y-auto space-y-3 flex-1">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700">Riwayat Termin Masuk</h4>
          <span class="text-xs font-semibold text-slate-500">{{ posTermins.length }} Kali Cicilan</span>
        </div>

        <div v-if="posTermins.length === 0" class="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
          Belum ada cicilan termin yang dicatat.
        </div>

        <div v-else class="space-y-2">
          <div 
            v-for="termin in posTermins" 
            :key="termin.id"
            class="p-3 rounded-xl border border-slate-200/80 bg-white flex items-center justify-between text-xs"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-slate-800">Termin ke-{{ termin.termin_ke }}</span>
                <span class="text-[10px] text-slate-400">{{ formatDate(termin.tanggal_bayar) }}</span>
              </div>
              <p v-if="termin.catatan" class="text-[11px] text-slate-500 mt-0.5 italic">"{{ termin.catatan }}"</p>
            </div>

            <div class="flex items-center gap-3">
              <div class="text-right">
                <span class="font-bold text-emerald-800">Rp {{ Number(termin.nominal).toLocaleString('id-ID') }}</span>
                <div v-if="termin.bukti_bayar_url" class="mt-0.5">
                  <button 
                    @click="openBukti(termin.bukti_bayar_url, `Termin ke-${termin.termin_ke} - ${studentName}`)"
                    class="text-[10px] text-emerald-600 hover:underline flex items-center gap-0.5 justify-end"
                  >
                    <Paperclip class="w-3 h-3" /> Bukti Foto
                  </button>
                </div>
              </div>

              <!-- Actions Edit & Delete -->
              <div class="flex items-center gap-1 pl-2 border-l border-slate-100">
                <button 
                  @click="startEdit(termin)" 
                  class="p-1 rounded text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                  title="Edit Termin"
                >
                  <Pencil class="w-3.5 h-3.5" />
                </button>
                <button 
                  @click="deleteTermin(termin.id)" 
                  class="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Hapus Termin"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Add / Edit Termin Form -->
        <div class="mt-4 pt-4 border-t border-slate-100">
          <div class="flex items-center justify-between mb-2">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700">
              {{ isEditingTermin ? `Edit Termin ke-${formTermin.termin_ke}` : 'Tambah Cicilan Baru' }}
            </h4>
            <button 
              v-if="isEditingTermin"
              @click="cancelEdit"
              type="button"
              class="text-[11px] text-slate-500 hover:text-slate-800 underline"
            >
              Batal Edit (Tambah Baru)
            </button>
          </div>

          <form @submit.prevent="submitTerminForm" class="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[11px] font-medium text-slate-600 mb-1">Termin Ke</label>
                <input 
                  v-model.number="formTermin.termin_ke" 
                  type="number" 
                  min="1" 
                  class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-slate-600 mb-1">Nominal (Rp)</label>
                <input 
                  v-model.number="formTermin.nominal" 
                  type="number" 
                  step="50000"
                  placeholder="500000"
                  class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[11px] font-medium text-slate-600 mb-1">Tanggal Pembayaran</label>
                <input 
                  v-model="formTermin.tanggal_bayar" 
                  type="date" 
                  class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-slate-600 mb-1">Catatan Tambahan</label>
                <input 
                  v-model="formTermin.catatan" 
                  type="text" 
                  placeholder="Transfer BSI / Cash via TU"
                  class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <!-- Upload / Link Bukti Transfer Termin -->
            <div class="p-2.5 bg-white border border-slate-200 rounded-lg space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                  <Paperclip class="w-3 h-3 text-emerald-600" /> Bukti Transfer Termin
                </label>
                <div class="flex items-center gap-1 text-[10px] bg-slate-100 p-0.5 rounded">
                  <button
                    type="button"
                    @click="buktiMode = 'upload'"
                    class="px-1.5 py-0.5 rounded font-medium"
                    :class="buktiMode === 'upload' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'"
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    @click="buktiMode = 'url'"
                    class="px-1.5 py-0.5 rounded font-medium"
                    :class="buktiMode === 'url' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'"
                  >
                    Link URL
                  </button>
                </div>
              </div>

              <div v-if="buktiMode === 'upload'">
                <input 
                  type="file" 
                  accept="image/*,.pdf" 
                  @change="handleFileUpload" 
                  class="block w-full text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                />
              </div>
              <div v-else>
                <input 
                  v-model="formTermin.bukti_bayar_url" 
                  type="url" 
                  placeholder="https://example.com/bukti-termin.jpg"
                  class="w-full px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div v-if="formTermin.bukti_bayar_url" class="flex items-center justify-between pt-1">
                <span class="text-[10px] text-emerald-600 font-medium truncate max-w-[280px]">
                  ✓ Bukti terlampir
                </span>
                <button 
                  type="button" 
                  @click="formTermin.bukti_bayar_url = ''" 
                  class="text-[10px] text-rose-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-1">
              <button 
                v-if="isEditingTermin"
                type="button"
                @click="cancelEdit"
                class="py-1.5 px-3 text-slate-600 text-xs font-semibold hover:bg-slate-200 rounded-lg transition-colors"
              >
                Batal
              </button>
              <button 
                type="submit" 
                class="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Plus v-if="!isEditingTermin" class="w-3.5 h-3.5" />
                {{ isEditingTermin ? 'Simpan Perubahan Termin' : 'Simpan Cicilan Termin' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <ModalBuktiTransfer 
    v-model="isBuktiModalOpen" 
    :image-url="activeBuktiUrl" 
    :title="activeBuktiTitle" 
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { X, Paperclip, Plus, Pencil, Trash2 } from 'lucide-vue-next';
import { useFinanceStore, type TahunanPos, type TahunanTermin } from '@/stores/financeStore';
import ModalBuktiTransfer from './ModalBuktiTransfer.vue';

const props = defineProps<{
  modelValue: boolean;
  pos?: TahunanPos | null;
  studentName?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
}>();

const financeStore = useFinanceStore();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const isBuktiModalOpen = ref(false);
const activeBuktiUrl = ref('');
const activeBuktiTitle = ref('');

const isEditingTermin = ref(false);
const editingTerminId = ref<string | null>(null);
const buktiMode = ref<'upload' | 'url'>('upload');

const posTermins = computed(() => {
  if (!props.pos) return [];
  return financeStore.terminList.filter(t => t.pos_id === props.pos!.id);
});

const totalMasuk = computed(() => {
  return posTermins.value.reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
});

const sisaTagihan = computed(() => {
  if (!props.pos) return 0;
  return Math.max(0, props.pos.target_nominal - totalMasuk.value);
});

const formTermin = ref({
  termin_ke: 1,
  nominal: 1000000,
  tanggal_bayar: new Date().toISOString().split('T')[0],
  catatan: '',
  bukti_bayar_url: ''
});

function close() {
  isOpen.value = false;
  cancelEdit();
}

function formatDate(d: string) {
  if (!d) return '-';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(d));
}

function openBukti(url: string, title: string) {
  activeBuktiUrl.value = url;
  activeBuktiTitle.value = title;
  isBuktiModalOpen.value = true;
}

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  if (!target.files || target.files.length === 0) return;
  const file = target.files[0];
  const reader = new FileReader();
  reader.onload = (e) => {
    formTermin.value.bukti_bayar_url = e.target?.result as string;
  };
  reader.readAsDataURL(file);
}

function startEdit(termin: TahunanTermin) {
  isEditingTermin.value = true;
  editingTerminId.value = termin.id;
  formTermin.value = {
    termin_ke: termin.termin_ke,
    nominal: Number(termin.nominal),
    tanggal_bayar: termin.tanggal_bayar,
    catatan: termin.catatan || '',
    bukti_bayar_url: termin.bukti_bayar_url || ''
  };
  buktiMode.value = termin.bukti_bayar_url?.startsWith('http') ? 'url' : 'upload';
}

function cancelEdit() {
  isEditingTermin.value = false;
  editingTerminId.value = null;
  formTermin.value = {
    termin_ke: (posTermins.value.length + 1) || 1,
    nominal: 1000000,
    tanggal_bayar: new Date().toISOString().split('T')[0],
    catatan: '',
    bukti_bayar_url: ''
  };
  buktiMode.value = 'upload';
}

async function deleteTermin(id: string) {
  if (confirm('Hapus rincian cicilan termin ini?')) {
    await financeStore.deleteTahunanTermin(id);
    if (editingTerminId.value === id) {
      cancelEdit();
    }
  }
}

async function submitTerminForm() {
  if (!props.pos) return;

  if (isEditingTermin.value && editingTerminId.value) {
    await financeStore.updateTahunanTermin(editingTerminId.value, {
      termin_ke: formTermin.value.termin_ke,
      nominal: formTermin.value.nominal,
      tanggal_bayar: formTermin.value.tanggal_bayar,
      catatan: formTermin.value.catatan,
      bukti_bayar_url: formTermin.value.bukti_bayar_url
    });
    cancelEdit();
  } else {
    await financeStore.addTahunanTermin({
      pos_id: props.pos.id,
      termin_ke: formTermin.value.termin_ke,
      nominal: formTermin.value.nominal,
      tanggal_bayar: formTermin.value.tanggal_bayar,
      catatan: formTermin.value.catatan,
      bukti_bayar_url: formTermin.value.bukti_bayar_url
    });

    // reset form next termin
    formTermin.value.termin_ke = posTermins.value.length + 1;
    formTermin.value.catatan = '';
    formTermin.value.bukti_bayar_url = '';
  }
}
</script>
