import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export type StagePpdb = 'inquiry' | 'formulir' | 'observasi' | 'diterima' | 'daftar_ulang';

export interface CalonSiswa {
  id: string;
  tahun_ajaran: string;
  nama_calon: string;
  nama_panggilan: string;
  kontak_ortu: string;
  status_tahap: StagePpdb;
  nominal_biaya_masuk: number;
  nominal_terbayar: number;
  catatan_observasi?: string;
  created_at?: string;
}

const DEFAULT_PPDB: CalonSiswa[] = [
  {
    id: 'ppdb-1',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Arkan Malik Al-Ghifari',
    nama_panggilan: 'Arkan',
    kontak_ortu: '081299887766',
    status_tahap: 'daftar_ulang',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 7500000,
    catatan_observasi: 'Konsentrasi baik, adaptif dengan guru montessori.'
  },
  {
    id: 'ppdb-2',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Khalisa Naura Shidqia',
    nama_panggilan: 'Khalisa',
    kontak_ortu: '085611223344',
    status_tahap: 'daftar_ulang',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 5000000,
    catatan_observasi: 'Bahasa ekspresif sangat kaya, siap masuk Primary A.'
  },
  {
    id: 'ppdb-3',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Fathir Zhafran Nugraha',
    nama_panggilan: 'Fathir',
    kontak_ortu: '081377889900',
    status_tahap: 'diterima',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 0,
    catatan_observasi: 'Lulus observasi motorik kasar dan halus. Menunggu pembayaran daftar ulang.'
  },
  {
    id: 'ppdb-4',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Safiyya Almahyra',
    nama_panggilan: 'Safiyya',
    kontak_ortu: '081233445588',
    status_tahap: 'observasi',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 0,
    catatan_observasi: 'Jadwal observasi: Sabtu pkl 09.00 WIB bersama Kepala Sekolah.'
  },
  {
    id: 'ppdb-5',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Bilal Hafidz Al-Ayyubi',
    nama_panggilan: 'Bilal',
    kontak_ortu: '081900112233',
    status_tahap: 'formulir',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 0,
    catatan_observasi: 'Formulir online terisi 80%, menunggu unggah akta lahir.'
  },
  {
    id: 'ppdb-6',
    tahun_ajaran: '2026/2027',
    nama_calon: 'Almeera Syakira',
    nama_panggilan: 'Almeera',
    kontak_ortu: '085244556677',
    status_tahap: 'inquiry',
    nominal_biaya_masuk: 7500000,
    nominal_terbayar: 0,
    catatan_observasi: 'Tanya info via WhatsApp setelah open house.'
  }
];

export const usePpdbStore = defineStore('ppdb', () => {
  const applicants = ref<CalonSiswa[]>([]);
  const kuotaTarget = ref(50);
  const isLoading = ref(false);

  async function loadPpdbData() {
    const cached = localStorage.getItem('kindera_ppdb');
    if (cached) {
      applicants.value = JSON.parse(cached);
    } else {
      applicants.value = [...DEFAULT_PPDB];
      saveToCache();
    }

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const { data, error } = await supabase
        .from(getTableName('calon_siswa_ppdb'))
        .select('*')
        .order('created_at', { ascending: false });

      if (data && data.length > 0 && !error) {
        applicants.value = data;
        saveToCache();
      }
    } catch (e) {
      console.warn('Fallback to local PPDB data:', e);
    } finally {
      isLoading.value = false;
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_ppdb', JSON.stringify(applicants.value));
  }

  const terdaftarCount = computed(() => {
    return applicants.value.filter(a => a.status_tahap === 'daftar_ulang' || a.status_tahap === 'diterima').length;
  });

  const sisaKursi = computed(() => {
    return Math.max(0, kuotaTarget.value - terdaftarCount.value);
  });

  const funnelCounts = computed(() => {
    return {
      inquiry: applicants.value.filter(a => a.status_tahap === 'inquiry').length,
      formulir: applicants.value.filter(a => a.status_tahap === 'formulir').length,
      observasi: applicants.value.filter(a => a.status_tahap === 'observasi').length,
      diterima: applicants.value.filter(a => a.status_tahap === 'diterima').length,
      daftar_ulang: applicants.value.filter(a => a.status_tahap === 'daftar_ulang').length
    };
  });

  async function addApplicant(applicant: Omit<CalonSiswa, 'id' | 'created_at'>) {
    const newApp: CalonSiswa = {
      ...applicant,
      id: 'ppdb-' + Date.now(),
      created_at: new Date().toISOString()
    };
    applicants.value.unshift(newApp);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('calon_siswa_ppdb')).insert([newApp]);
      } catch (e) {
        console.error(e);
      }
    }
    return newApp;
  }

  async function updateApplicantStatus(id: string, newStatus: StagePpdb) {
    const idx = applicants.value.findIndex(a => a.id === id);
    if (idx !== -1) {
      applicants.value[idx].status_tahap = newStatus;
      saveToCache();

      if (!isDemoMode) {
        try {
          await supabase.from(getTableName('calon_siswa_ppdb')).update({ status_tahap: newStatus }).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }

  return {
    applicants,
    kuotaTarget,
    isLoading,
    terdaftarCount,
    sisaKursi,
    funnelCounts,
    loadPpdbData,
    addApplicant,
    updateApplicantStatus
  };
});
