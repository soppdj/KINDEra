<template>
  <div class="space-y-4">
    <!-- Controls Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
      <div class="flex flex-wrap items-center gap-2.5">
        <div>
          <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Bulan</label>
          <select 
            v-model="financeStore.selectedBulan" 
            class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option v-for="bln in months" :key="bln" :value="bln">{{ bln }}</option>
          </select>
        </div>

        <div>
          <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Tahun</label>
          <select 
            v-model="financeStore.selectedTahun" 
            class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option :value="2025">2025</option>
            <option :value="2026">2026</option>
            <option :value="2027">2027</option>
          </select>
        </div>

        <div>
          <label class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Filter Kelas</label>
          <select 
            v-model="filterKelas" 
            class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="all">Semua Kelas</option>
            <option value="Calistung">Calistung</option>
            <option value="Montessori Class">Montessori Class</option>
            <option value="Primary A">Primary A</option>
            <option value="Primary B">Primary B</option>
          </select>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button 
          @click="openAddModal" 
          type="button"
          class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Plus class="w-3.5 h-3.5" /> Catat SPP Manual
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold">
              <th class="py-3 px-4">Nama Siswa</th>
              <th class="py-3 px-4">Kelas</th>
              <th class="py-3 px-4">Bulan & Tahun</th>
              <th class="py-3 px-4">Nominal</th>
              <th class="py-3 px-4">Kanal Input</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4">Bukti Transfer</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="filteredSppList.length === 0">
              <td colspan="8" class="py-8 text-center text-slate-400">
                Tidak ada data SPP yang cocok untuk filter periode ini.
              </td>
            </tr>
            <tr 
              v-for="item in filteredSppList" 
              :key="item.id"
              class="hover:bg-slate-50/60 transition-colors"
            >
              <td class="py-3 px-4 font-semibold text-slate-800">
                {{ getStudent(item.siswa_id)?.nama_lengkap || 'Siswa' }}
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {{ getStudent(item.siswa_id)?.kelas || '-' }}
                </span>
              </td>
              <td class="py-3 px-4 text-slate-600">
                {{ item.bulan }} {{ item.tahun }}
              </td>
              <td class="py-3 px-4 font-bold text-slate-900">
                Rp {{ Number(item.nominal).toLocaleString('id-ID') }}
              </td>
              <td class="py-3 px-4">
                <span 
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                  :class="[
                    item.metode_input === 'telegram' ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'bg-slate-50 text-slate-600 border border-slate-200'
                  ]"
                >
                  <Send v-if="item.metode_input === 'telegram'" class="w-3 h-3 text-sky-600" />
                  <Globe v-else class="w-3 h-3 text-slate-400" />
                  {{ item.metode_input }}
                </span>
              </td>
              <td class="py-3 px-4">
                <span 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  :class="[
                    item.status === 'lunas' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  ]"
                >
                  {{ item.status }}
                </span>
              </td>
              <td class="py-3 px-4">
                <button 
                  v-if="item.bukti_bayar_url" 
                  @click="showBukti(item.bukti_bayar_url, `SPP ${item.bulan} - ${getStudent(item.siswa_id)?.nama_lengkap}`)"
                  class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  <Paperclip class="w-3.5 h-3.5" /> Lihat Foto
                </button>
                <span v-else class="text-slate-400 text-[11px]">-</span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="flex items-center justify-end gap-1">
                  <button 
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                    title="Edit SPP"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                  </button>
                  <button 
                    @click="promptDelete(item)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Hapus SPP"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Catat / Edit SPP -->
    <div 
      v-if="isFormModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isFormModalOpen = false"
    >
      <div class="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 overflow-y-auto max-h-[90vh]">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">
              {{ isEditing ? 'Edit Data Pembayaran SPP' : 'Catat Pembayaran SPP' }}
            </h3>
            <p class="text-xs text-slate-500">
              {{ isEditing ? 'Perbarui rincian, status, atau bukti transfer SPP' : 'Input data SPP siswa TK Khoirur Rooziqiin' }}
            </p>
          </div>
          <button @click="isFormModalOpen = false" class="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="submitSppForm" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Siswa</label>
            <select 
              v-model="formSpp.siswa_id" 
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              required
            >
              <option disabled value="">-- Pilih Nama Siswa --</option>
              <option v-for="s in studentStore.students" :key="s.id" :value="s.id">
                {{ s.nama_lengkap }} ({{ s.kelas }}) - NIS: {{ s.nis }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Bulan</label>
              <select 
                v-model="formSpp.bulan" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option v-for="b in months" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
              <select 
                v-model.number="formSpp.tahun" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option :value="2025">2025</option>
                <option :value="2026">2026</option>
                <option :value="2027">2027</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
              <input 
                v-model.number="formSpp.nominal" 
                type="number" 
                step="50000"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select 
                v-model="formSpp.status" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="lunas">Lunas</option>
                <option value="belum">Belum Lunas</option>
              </select>
            </div>
          </div>

          <!-- Bukti Transfer Upload / Link Section -->
          <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div class="flex items-center justify-between">
              <label class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Paperclip class="w-3.5 h-3.5 text-emerald-600" /> Bukti Transfer
              </label>
              <div class="flex items-center gap-1 text-[11px] bg-slate-200/70 p-0.5 rounded-lg">
                <button
                  type="button"
                  @click="buktiMode = 'upload'"
                  class="px-2 py-0.5 rounded font-semibold transition-all"
                  :class="buktiMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
                >
                  Upload Berkas
                </button>
                <button
                  type="button"
                  @click="buktiMode = 'url'"
                  class="px-2 py-0.5 rounded font-semibold transition-all"
                  :class="buktiMode === 'url' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
                >
                  Link URL
                </button>
              </div>
            </div>

            <!-- Upload File Input -->
            <div v-if="buktiMode === 'upload'" class="space-y-1.5">
              <input 
                type="file" 
                accept="image/*,.pdf" 
                @change="handleFileUpload" 
                class="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
              <p class="text-[10px] text-slate-400">Format JPG, PNG, atau PDF (maks 5MB)</p>
            </div>

            <!-- Link URL Input -->
            <div v-else class="space-y-1.5">
              <input 
                v-model="formSpp.bukti_bayar_url" 
                type="url" 
                placeholder="https://example.com/bukti.jpg"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <!-- Preview Bukti jika ada -->
            <div v-if="formSpp.bukti_bayar_url" class="pt-1 flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
              <div class="flex items-center gap-2 overflow-hidden">
                <img 
                  :src="formSpp.bukti_bayar_url" 
                  alt="Preview" 
                  class="w-9 h-9 object-cover rounded border border-slate-200 shrink-0"
                  @error="(e: any) => e.target.style.display = 'none'"
                />
                <span class="text-xs text-slate-600 truncate max-w-[220px]">
                  Bukti terlampir
                </span>
              </div>
              <button 
                type="button" 
                @click="formSpp.bukti_bayar_url = ''" 
                class="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1 rounded hover:bg-rose-50"
              >
                Hapus Lampiran
              </button>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button 
              @click="isFormModalOpen = false" 
              type="button" 
              class="px-3.5 py-1.5 text-xs text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button 
              type="submit" 
              class="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs transition-colors"
            >
              {{ isEditing ? 'Simpan Perubahan' : 'Simpan SPP' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Konfirmasi Hapus -->
    <div 
      v-if="isDeleteModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isDeleteModalOpen = false"
    >
      <div class="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center">
        <div class="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <Trash2 class="w-6 h-6" />
        </div>
        <h3 class="text-base font-bold text-slate-900 mb-1">Hapus Catatan SPP?</h3>
        <p class="text-xs text-slate-500 mb-4">
          Data pembayaran SPP <span class="font-bold text-slate-800">{{ itemToDeleteStudentName }}</span> bulan {{ itemToDelete?.bulan }} {{ itemToDelete?.tahun }} akan dihapus secara permanen.
        </p>
        <div class="flex items-center justify-center gap-2">
          <button 
            @click="isDeleteModalOpen = false" 
            class="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button 
            @click="executeDelete" 
            class="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-xs transition-colors"
          >
            Ya, Hapus Data
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Bukti Transfer Viewer -->
    <ModalBuktiTransfer 
      v-model="isBuktiModalOpen" 
      :image-url="activeBuktiUrl" 
      :title="activeBuktiTitle" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Plus, Send, Globe, Paperclip, Pencil, Trash2, X } from 'lucide-vue-next';
import { useFinanceStore, type SppRecord } from '@/stores/financeStore';
import { useStudentStore } from '@/stores/studentStore';
import ModalBuktiTransfer from './ModalBuktiTransfer.vue';

const financeStore = useFinanceStore();
const studentStore = useStudentStore();

const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const filterKelas = ref('all');

const isFormModalOpen = ref(false);
const isEditing = ref(false);
const editingId = ref<string | null>(null);

const isDeleteModalOpen = ref(false);
const itemToDelete = ref<SppRecord | null>(null);

const isBuktiModalOpen = ref(false);
const activeBuktiUrl = ref('');
const activeBuktiTitle = ref('');

const buktiMode = ref<'upload' | 'url'>('upload');

const formSpp = ref({
  siswa_id: '',
  bulan: financeStore.selectedBulan,
  tahun: financeStore.selectedTahun,
  nominal: 450000,
  status: 'lunas' as 'lunas' | 'belum',
  bukti_bayar_url: '',
  metode_input: 'web' as 'web' | 'telegram'
});

const filteredSppList = computed(() => {
  return financeStore.sppList.filter(item => {
    const matchBulan = item.bulan.toLowerCase() === financeStore.selectedBulan.toLowerCase();
    const matchTahun = item.tahun === financeStore.selectedTahun;

    const student = getStudent(item.siswa_id);
    const matchKelas = filterKelas.value === 'all' || student?.kelas === filterKelas.value;

    return matchBulan && matchTahun && matchKelas;
  });
});

function getStudent(id: string) {
  return studentStore.students.find(s => s.id === id);
}

const itemToDeleteStudentName = computed(() => {
  if (!itemToDelete.value) return '';
  return getStudent(itemToDelete.value.siswa_id)?.nama_lengkap || 'Siswa';
});

function showBukti(url: string, title: string) {
  activeBuktiUrl.value = url;
  activeBuktiTitle.value = title;
  isBuktiModalOpen.value = true;
}

function openAddModal() {
  isEditing.value = false;
  editingId.value = null;
  formSpp.value = {
    siswa_id: studentStore.students[0]?.id || '',
    bulan: financeStore.selectedBulan,
    tahun: financeStore.selectedTahun,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: '',
    metode_input: 'web'
  };
  buktiMode.value = 'upload';
  isFormModalOpen.value = true;
}

function openEditModal(item: SppRecord) {
  isEditing.value = true;
  editingId.value = item.id;
  formSpp.value = {
    siswa_id: item.siswa_id,
    bulan: item.bulan,
    tahun: item.tahun,
    nominal: Number(item.nominal),
    status: item.status,
    bukti_bayar_url: item.bukti_bayar_url || '',
    metode_input: item.metode_input
  };
  buktiMode.value = item.bukti_bayar_url?.startsWith('http') ? 'url' : 'upload';
  isFormModalOpen.value = true;
}

function promptDelete(item: SppRecord) {
  itemToDelete.value = item;
  isDeleteModalOpen.value = true;
}

async function executeDelete() {
  if (itemToDelete.value) {
    await financeStore.deleteSppRecord(itemToDelete.value.id);
  }
  isDeleteModalOpen.value = false;
  itemToDelete.value = null;
}

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  if (!target.files || target.files.length === 0) return;
  const file = target.files[0];
  const reader = new FileReader();
  reader.onload = (e) => {
    formSpp.value.bukti_bayar_url = e.target?.result as string;
  };
  reader.readAsDataURL(file);
}

async function submitSppForm() {
  if (!formSpp.value.siswa_id) return;

  if (isEditing.value && editingId.value) {
    await financeStore.updateSppRecord(editingId.value, {
      siswa_id: formSpp.value.siswa_id,
      bulan: formSpp.value.bulan,
      tahun: formSpp.value.tahun,
      nominal: formSpp.value.nominal,
      status: formSpp.value.status,
      bukti_bayar_url: formSpp.value.bukti_bayar_url
    });
  } else {
    await financeStore.addSppRecord({
      siswa_id: formSpp.value.siswa_id,
      bulan: formSpp.value.bulan,
      tahun: formSpp.value.tahun,
      nominal: formSpp.value.nominal,
      status: formSpp.value.status,
      bukti_bayar_url: formSpp.value.bukti_bayar_url,
      metode_input: 'web'
    });
  }

  isFormModalOpen.value = false;
}
</script>
