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

const DEFAULT_SPP: SppRecord[] = [
  {
    id: 'spp-1',
    siswa_id: 's-001',
    bulan: currentMonthName,
    tahun: currentYear,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    metode_input: 'telegram',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'spp-2',
    siswa_id: 's-002',
    bulan: currentMonthName,
    tahun: currentYear,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: '',
    metode_input: 'web',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 'spp-3',
    siswa_id: 's-003',
    bulan: currentMonthName,
    tahun: currentYear,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    metode_input: 'telegram',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'spp-4',
    siswa_id: 's-004',
    bulan: currentMonthName,
    tahun: currentYear,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: '',
    metode_input: 'web',
    created_at: new Date(Date.now() - 3600000 * 36).toISOString()
  },
  {
    id: 'spp-5',
    siswa_id: 's-005',
    bulan: currentMonthName,
    tahun: currentYear,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: '',
    metode_input: 'telegram',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    id: 'spp-6',
    siswa_id: 's-001',
    bulan: 'Juli',
    tahun: 2026,
    nominal: 450000,
    status: 'lunas',
    bukti_bayar_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    metode_input: 'telegram',
    created_at: '2026-07-05T08:00:00Z'
  }
];

const DEFAULT_POS: TahunanPos[] = [
  { id: 'pos-1', siswa_id: 's-001', nama_pos: 'DSP & Sarana Montessori', tahun_ajaran: '2026/2027', target_nominal: 6000000 },
  { id: 'pos-2', siswa_id: 's-002', nama_pos: 'DSP & Sarana Montessori', tahun_ajaran: '2026/2027', target_nominal: 6000000 },
  { id: 'pos-3', siswa_id: 's-003', nama_pos: 'DSP & Sarana Montessori', tahun_ajaran: '2026/2027', target_nominal: 5500000 },
  { id: 'pos-4', siswa_id: 's-004', nama_pos: 'DSP & Sarana Montessori', tahun_ajaran: '2026/2027', target_nominal: 6000000 },
  { id: 'pos-5', siswa_id: 's-005', nama_pos: 'DSP & Sarana Montessori', tahun_ajaran: '2026/2027', target_nominal: 6000000 }
];

const DEFAULT_TERMIN: TahunanTermin[] = [
  { id: 'term-1', pos_id: 'pos-1', termin_ke: 1, nominal: 2000000, tanggal_bayar: '2026-07-05', catatan: 'Pembayaran DP daftar ulang' },
  { id: 'term-2', pos_id: 'pos-1', termin_ke: 2, nominal: 2000000, tanggal_bayar: '2026-08-10', catatan: 'Cicilan ke-2 via transfer Bank Muamalat' },
  { id: 'term-3', pos_id: 'pos-2', termin_ke: 1, nominal: 3000000, tanggal_bayar: '2026-07-06', catatan: 'Termin pertama 50%' },
  { id: 'term-4', pos_id: 'pos-3', termin_ke: 1, nominal: 2500000, tanggal_bayar: '2026-07-08', catatan: 'Termin pertama masuk' },
  { id: 'term-5', pos_id: 'pos-4', termin_ke: 1, nominal: 6000000, tanggal_bayar: '2026-07-02', catatan: 'Pelunasan lunas di muka' }
];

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

    sppList.value = cachedSpp ? JSON.parse(cachedSpp) : [...DEFAULT_SPP];
    posList.value = cachedPos ? JSON.parse(cachedPos) : [...DEFAULT_POS];
    terminList.value = cachedTerm ? JSON.parse(cachedTerm) : [...DEFAULT_TERMIN];

    saveToCache();

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const [resSpp, resPos, resTerm] = await Promise.all([
        supabase.from(getTableName('iuran_bulanan')).select('*').order('created_at', { ascending: false }),
        supabase.from(getTableName('iuran_tahunan_pos')).select('*'),
        supabase.from(getTableName('iuran_tahunan_termin')).select('*').order('tanggal_bayar', { ascending: false })
      ]);

      if (resSpp.data && resSpp.data.length > 0) sppList.value = resSpp.data;
      if (resPos.data && resPos.data.length > 0) posList.value = resPos.data;
      if (resTerm.data && resTerm.data.length > 0) terminList.value = resTerm.data;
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
    const newRecord: SppRecord = {
      ...record,
      id: 'spp-' + Date.now(),
      created_at: new Date().toISOString()
    };
    sppList.value.unshift(newRecord);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('iuran_bulanan')).insert([newRecord]);
      } catch (e) {
        console.error(e);
      }
    }
    return newRecord;
  }

  async function addTahunanTermin(termin: Omit<TahunanTermin, 'id' | 'created_at'>) {
    const newTermin: TahunanTermin = {
      ...termin,
      id: 'term-' + Date.now(),
      created_at: new Date().toISOString()
    };
    terminList.value.unshift(newTermin);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('iuran_tahunan_termin')).insert([newTermin]);
      } catch (e) {
        console.error(e);
      }
    }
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
