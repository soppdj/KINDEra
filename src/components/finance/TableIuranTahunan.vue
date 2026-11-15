<template>
  <div class="space-y-4">
    <!-- Header info banner -->
    <div class="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h4 class="text-xs font-bold text-indigo-950 uppercase tracking-wider">Pos Iuran Tahunan</h4>
        <p class="text-xs text-indigo-700 mt-0.5">
          Monitoring skema pembayaran bertahap (termin) untuk uang pangkal & pengembangan fasilitas.
        </p>
      </div>

      <div class="flex items-center gap-4 text-xs">
        <div>
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Total Target</span>
          <span class="font-bold text-slate-800">Rp {{ financeStore.totalTahunanTarget.toLocaleString('id-ID') }}</span>
        </div>
        <div class="h-6 w-px bg-indigo-200"></div>
        <div>
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Total Terkumpul</span>
          <span class="font-bold text-emerald-700">Rp {{ financeStore.totalTahunanMasuk.toLocaleString('id-ID') }}</span>
        </div>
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
              <th class="py-3 px-4">Target Pos</th>
              <th class="py-3 px-4">Total Terbayar</th>
              <th class="py-3 px-4">Sisa Tagihan</th>
              <th class="py-3 px-4 w-44">Progres Pelunasan</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr 
              v-for="pos in financeStore.posList" 
              :key="pos.id"
              class="hover:bg-slate-50/60 transition-colors"
            >
              <td class="py-3 px-4 font-semibold text-slate-800">
                {{ getStudent(pos.siswa_id)?.nama_lengkap || 'Siswa' }}
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {{ getStudent(pos.siswa_id)?.kelas || '-' }}
                </span>
              </td>
              <td class="py-3 px-4 font-medium text-slate-700">
                Rp {{ Number(pos.target_nominal).toLocaleString('id-ID') }}
              </td>
              <td class="py-3 px-4 font-bold text-emerald-700">
                Rp {{ getTerbayar(pos.id).toLocaleString('id-ID') }}
              </td>
              <td class="py-3 px-4 font-semibold text-rose-600">
                Rp {{ Math.max(0, pos.target_nominal - getTerbayar(pos.id)).toLocaleString('id-ID') }}
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-2">
                  <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div 
                      class="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      :style="{ width: `${getPercentage(pos)}%` }"
                    ></div>
                  </div>
                  <span class="text-[11px] font-semibold text-slate-600 w-8 text-right">
                    {{ getPercentage(pos) }}%
                  </span>
                </div>
              </td>
              <td class="py-3 px-4 text-right">
                <button 
                  @click="openTerminModal(pos)"
                  class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors"
                >
                  Rincian Termin ({{ getTerminCount(pos.id) }})
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Detail Termin -->
    <ModalDetailTermin 
      v-model="isTerminModalOpen"
      :pos="selectedPos"
      :student-name="selectedStudentName"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useFinanceStore, type TahunanPos } from '@/stores/financeStore';
import { useStudentStore } from '@/stores/studentStore';
import ModalDetailTermin from './ModalDetailTermin.vue';

const financeStore = useFinanceStore();
const studentStore = useStudentStore();

const isTerminModalOpen = ref(false);
const selectedPos = ref<TahunanPos | null>(null);
const selectedStudentName = ref('');

function getStudent(id: string) {
  return studentStore.students.find(s => s.id === id);
}

function getTerbayar(posId: string) {
  return financeStore.terminList
    .filter(t => t.pos_id === posId)
    .reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
}

function getTerminCount(posId: string) {
  return financeStore.terminList.filter(t => t.pos_id === posId).length;
}

function getPercentage(pos: TahunanPos) {
  const terbayar = getTerbayar(pos.id);
  if (!pos.target_nominal) return 0;
  return Math.min(100, Math.round((terbayar / pos.target_nominal) * 100));
}

function openTerminModal(pos: TahunanPos) {
  selectedPos.value = pos;
  selectedStudentName.value = getStudent(pos.siswa_id)?.nama_lengkap || 'Siswa';
  isTerminModalOpen.value = true;
}
</script>
