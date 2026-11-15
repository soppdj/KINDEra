<template>
  <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
    <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
      <div>
        <h3 class="text-sm font-bold text-slate-900">Formulir 3 Blok Refleksi Kepala Sekolah</h3>
        <p class="text-xs text-slate-500">Catat observasi manajerial, supervisi pedagogi Montessori, dan sarana</p>
      </div>
      <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
        Supervisi Terstruktur
      </span>
    </div>

    <form @submit.prevent="submitJournal" class="space-y-4">
      <!-- Top Row: Tanggal & Kategori -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Observasi</label>
          <input 
            v-model="form.tanggal" 
            type="date" 
            required
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Supervisi</label>
          <select 
            v-model="form.kategori" 
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="Manajerial">Manajerial & Keuangan</option>
            <option value="Supervisi Guru / Montessori">Supervisi Guru / Montessori</option>
            <option value="Kesiswaan">Kesiswaan & Perkembangan Murid</option>
            <option value="Sarpras & APE">Sarpras & APE (Alat Peraga Edukatif)</option>
          </select>
        </div>
      </div>

      <!-- 3 BLOK REFLEKSI -->
      <!-- Blok 1: Temuan Lapangan -->
      <div class="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/30 space-y-1.5">
        <label class="block text-xs font-bold text-amber-900 flex items-center gap-1.5">
          <span class="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px]">1</span>
          Blok I: Temuan Lapangan / Masalah Faktual
        </label>
        <p class="text-[11px] text-amber-700">Tuliskan fakta objektif yang teramati saat berkeliling kelas atau memeriksa administrasi.</p>
        <textarea 
          v-model="form.temuan_lapangan" 
          rows="2" 
          required
          placeholder="Contoh: Guru sentra belum konsisten menggunakan Three-Period Lesson pada aparatus Sandpaper Letters..."
          class="w-full p-2.5 text-xs rounded-lg border border-amber-200 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
        ></textarea>
      </div>

      <!-- Blok 2: Keputusan & Tindakan -->
      <div class="p-3.5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 space-y-1.5">
        <label class="block text-xs font-bold text-indigo-900 flex items-center gap-1.5">
          <span class="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">2</span>
          Blok II: Keputusan & Tindakan Kepala Sekolah
        </label>
        <p class="text-[11px] text-indigo-700">Keputusan atau instruksi langsung yang Anda ambil selaku kepala sekolah.</p>
        <textarea 
          v-model="form.keputusan_tindakan" 
          rows="2" 
          required
          placeholder="Contoh: Mengadakan sesi 1-on-1 coaching singkat pasca kepulangan murid untuk simulasi teknik presentasi..."
          class="w-full p-2.5 text-xs rounded-lg border border-indigo-200 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
        ></textarea>
      </div>

      <!-- Blok 3: Tindak Lanjut Besok -->
      <div class="p-3.5 rounded-xl border border-emerald-200/80 bg-emerald-50/30 space-y-1.5">
        <label class="block text-xs font-bold text-emerald-900 flex items-center gap-1.5">
          <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
          Blok III: Tindak Lanjut Esok Hari (Action Item)
        </label>
        <p class="text-[11px] text-emerald-700">Langkah spesifik yang harus dicek atau dituntaskan besok hari.</p>
        <textarea 
          v-model="form.tindak_lanjut_besok" 
          rows="2" 
          placeholder="Contoh: Observasi ulang 10 menit pertama sesi kerja mandiri kelas Primary A..."
          class="w-full p-2.5 text-xs rounded-lg border border-emerald-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
        ></textarea>
      </div>

      <div class="flex justify-end pt-2">
        <button 
          type="submit" 
          class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
        >
          <CheckCircle2 class="w-4 h-4" /> Simpan Jurnal Refleksi
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CheckCircle2 } from 'lucide-vue-next';
import { useJournalStore, type JournalKategori } from '@/stores/journalStore';

const journalStore = useJournalStore();

const form = ref({
  tanggal: new Date().toISOString().split('T')[0],
  kategori: 'Supervisi Guru / Montessori' as JournalKategori,
  temuan_lapangan: '',
  keputusan_tindakan: '',
  tindak_lanjut_besok: ''
});

async function submitJournal() {
  if (!form.value.temuan_lapangan || !form.value.keputusan_tindakan) return;

  await journalStore.addJournal({
    tanggal: form.value.tanggal,
    kategori: form.value.kategori,
    temuan_lapangan: form.value.temuan_lapangan,
    keputusan_tindakan: form.value.keputusan_tindakan,
    tindak_lanjut_besok: form.value.tindak_lanjut_besok
  });

  // reset form except date & category
  form.value.temuan_lapangan = '';
  form.value.keputusan_tindakan = '';
  form.value.tindak_lanjut_besok = '';
}
</script>
