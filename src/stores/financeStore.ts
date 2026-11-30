import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export interface SppRecord {
  id: string;
  siswa_id: string;
  bulan: string;
  tahun: number;
  nominal: number;
  status: 'lunas' | 'belum';
  bukti_bayar_url?: string;
  metode_input: 'web' | 'telegram';
  created_at?: string;
}

export interface TahunanPos {
  id: string;
  siswa_id: string;
  nama_pos: string;
  tahun_ajaran: string;
  target_nominal: number;
  created_at?: string;
}

export interface TahunanTermin {
  id: string;
  pos_id: string;
  termin_ke: number;
  nominal: number;
  tanggal_bayar: string;
  bukti_bayar_url?: string;
  catatan?: string;
  created_at?: string;
}

const BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const currentMonthIndex = new Date().getMonth();
const currentMonthName = BULAN_LIST[currentMonthIndex];
const currentYear = new Date().getFullYear();

const DEFAULT_SPP: SppRecord[] = [];
const DEFAULT_POS: TahunanPos[] = [];
const DEFAULT_TERMIN: TahunanTermin[] = [];

const TEMPLATE_FINANCE_IDS = new Set([
  'spp-1', 'spp-2', 'spp-3', 'spp-4', 'spp-5', 'spp-6',
  'pos-1', 'pos-2', 'pos-3', 'pos-4', 'pos-5',
  'term-1', 'term-2', 'term-3', 'term-4', 'term-5'
]);

const TEMPLATE_STUDENT_IDS = new Set(['s-001', 's-002', 's-003', 's-004', 's-005', 's-006']);

export const useFinanceStore = defineStore('finance', () => {
  const sppList = ref<SppRecord[]>([]);
  const posList = ref<TahunanPos[]>([]);
  const terminList = ref<TahunanTermin[]>([]);
  const isLoading = ref(false);

  // Active filters - realtime dynamic month & year
  const selectedBulan = ref(currentMonthName);
  const selectedTahun = ref(currentYear);

  async function loadFinanceData() {
    const cachedSpp = localStorage.getItem('kindera_spp');
    const cachedPos = localStorage.getItem('kindera_pos');
    const cachedTerm = localStorage.getItem('kindera_termin');

    try {
      sppList.value = cachedSpp
        ? (JSON.parse(cachedSpp) as SppRecord[]).filter(s => !TEMPLATE_FINANCE_IDS.has(s.id) && !TEMPLATE_STUDENT_IDS.has(s.siswa_id))
        : [...DEFAULT_SPP];
    } catch {
      sppList.value = [];
    }

    try {
      posList.value = cachedPos
        ? (JSON.parse(cachedPos) as TahunanPos[]).filter(p => !TEMPLATE_FINANCE_IDS.has(p.id) && !TEMPLATE_STUDENT_IDS.has(p.siswa_id))
        : [...DEFAULT_POS];
    } catch {
      posList.value = [];
    }

    try {
      terminList.value = cachedTerm
        ? (JSON.parse(cachedTerm) as TahunanTermin[]).filter(t => !TEMPLATE_FINANCE_IDS.has(t.id) && !TEMPLATE_FINANCE_IDS.has(t.pos_id))
        : [...DEFAULT_TERMIN];
    } catch {
      terminList.value = [];
    }

    saveToCache();

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const [resSpp, resPos, resTerm] = await Promise.all([
        supabase.from(getTableName('iuran_bulanan')).select('*').order('created_at', { ascending: false }),
        supabase.from(getTableName('iuran_tahunan_pos')).select('*'),
        supabase.from(getTableName('iuran_tahunan_termin')).select('*').order('tanggal_bayar', { ascending: false })
      ]);

      if (!resSpp.error && resSpp.data) sppList.value = resSpp.data;
      if (!resPos.error && resPos.data) posList.value = resPos.data;
      if (!resTerm.error && resTerm.data) terminList.value = resTerm.data;
      saveToCache();
    } catch (err) {
      console.warn('Using cached finance data:', err);
    } finally {
      isLoading.value = false;
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_spp', JSON.stringify(sppList.value));
    localStorage.setItem('kindera_pos', JSON.stringify(posList.value));
    localStorage.setItem('kindera_termin', JSON.stringify(terminList.value));
  }

  // Calculations for KPI Cards & 3D Chart
  const totalSppMasuk = computed(() => {
    return sppList.value.reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
  });

  const targetSppBulanIni = computed(() => {
    return 25000000; // Target default Rp 25.000.000 / bulan
  });

  const totalTahunanMasuk = computed(() => {
    return terminList.value.reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
  });

  const totalTahunanTarget = computed(() => {
    return posList.value.reduce((acc, curr) => acc + Number(curr.target_nominal || 0), 0) || 50000000;
  });

  const sppLunasCount = computed(() => {
    return sppList.value.filter(s => s.status === 'lunas' && s.bulan.toLowerCase() === selectedBulan.value.toLowerCase()).length;
  });

  const sppPercentage = computed(() => {
    if (targetSppBulanIni.value === 0) return 0;
    const bulanMasuk = sppList.value
      .filter(s => s.bulan.toLowerCase() === selectedBulan.value.toLowerCase())
      .reduce((acc, s) => acc + Number(s.nominal || 0), 0);
    return Math.min(100, Math.round((bulanMasuk / targetSppBulanIni.value) * 100));
  });

  async function addSppRecord(record: Omit<SppRecord, 'id' | 'created_at'>) {
    if (!isDemoMode) {
      const { data, error } = await supabase
        .from(getTableName('iuran_bulanan'))
        .insert([record])
        .select()
        .single();
      if (error) {
        console.error('Gagal menyimpan SPP ke Supabase:', error);
        throw new Error(error.message);
      }
      const inserted = data as SppRecord;
      sppList.value.unshift(inserted);
      saveToCache();
      return inserted;
    }

    const newRecord: SppRecord = {
      ...record,
      id: 'spp-' + Date.now(),
      created_at: new Date().toISOString()
    };
    sppList.value.unshift(newRecord);
    saveToCache();
    return newRecord;
  }

  async function addTahunanTermin(termin: Omit<TahunanTermin, 'id' | 'created_at'>) {
    if (!isDemoMode) {
      const { data, error } = await supabase
        .from(getTableName('iuran_tahunan_termin'))
        .insert([termin])
        .select()
        .single();
      if (error) {
        console.error('Gagal menyimpan termin ke Supabase:', error);
        throw new Error(error.message);
      }
      const inserted = data as TahunanTermin;
      terminList.value.unshift(inserted);
      saveToCache();
      return inserted;
    }

    const newTermin: TahunanTermin = {
      ...termin,
      id: 'term-' + Date.now(),
      created_at: new Date().toISOString()
    };
    terminList.value.unshift(newTermin);
    saveToCache();
    return newTermin;
  }

  async function updateSppRecord(id: string, updates: Partial<SppRecord>) {
    const idx = sppList.value.findIndex(s => s.id === id);
    if (idx !== -1) {
      sppList.value[idx] = { ...sppList.value[idx], ...updates };
      saveToCache();
      if (!isDemoMode) {
        try {
          await supabase.from(getTableName('iuran_bulanan')).update(updates).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }

  async function deleteSppRecord(id: string) {
    sppList.value = sppList.value.filter(s => s.id !== id);
    saveToCache();
    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('iuran_bulanan')).delete().eq('id', id);
      } catch (e) {
        console.error(e);
      }
    }
  }

  async function updateTahunanTermin(id: string, updates: Partial<TahunanTermin>) {
    const idx = terminList.value.findIndex(t => t.id === id);
    if (idx !== -1) {
      terminList.value[idx] = { ...terminList.value[idx], ...updates };
      saveToCache();
      if (!isDemoMode) {
        try {
          await supabase.from(getTableName('iuran_tahunan_termin')).update(updates).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }

  async function deleteTahunanTermin(id: string) {
    terminList.value = terminList.value.filter(t => t.id !== id);
    saveToCache();
    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('iuran_tahunan_termin')).delete().eq('id', id);
      } catch (e) {
        console.error(e);
      }
    }
  }

  async function updateTahunanPos(id: string, updates: Partial<TahunanPos>) {
    const idx = posList.value.findIndex(p => p.id === id);
    if (idx !== -1) {
      posList.value[idx] = { ...posList.value[idx], ...updates };
      saveToCache();
      if (!isDemoMode) {
        try {
          await supabase.from(getTableName('iuran_tahunan_pos')).update(updates).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }

  return {
    sppList,
    posList,
    terminList,
    isLoading,
    selectedBulan,
    selectedTahun,
    currentMonthName,
    currentYear,
    totalSppMasuk,
    targetSppBulanIni,
    totalTahunanMasuk,
    totalTahunanTarget,
    sppLunasCount,
    sppPercentage,
    loadFinanceData,
    addSppRecord,
    updateSppRecord,
    deleteSppRecord,
    addTahunanTermin,
    updateTahunanTermin,
    deleteTahunanTermin,
    updateTahunanPos
  };
});
