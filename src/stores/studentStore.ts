import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export interface Siswa {
  id: string;
  nis: string;
  nama_lengkap: string;
  nama_panggilan: string;
  kelas: 'Calistung' | 'Montessori Class' | 'Primary A' | 'Primary B' | string;
  foto_url?: string;
  nama_wali: string;
  kontak_wali: string;
  status: 'aktif' | 'non-aktif' | 'alumni';
  catatan_khusus?: string;
  created_at?: string;
}

const DEFAULT_SISWA: Siswa[] = [
  {
    id: 's-001',
    nis: '20260101',
    nama_lengkap: 'Muhammad Rayyan Al-Fatih',
    nama_panggilan: 'Rayyan',
    kelas: 'Primary A',
    foto_url: '',
    nama_wali: 'dr. Hendra Pratama',
    kontak_wali: '081234567890',
    status: 'aktif',
    catatan_khusus: 'Sangat menyukai aparatus Silinder Sensori Montessori, mandiri saat makan siang.'
  },
  {
    id: 's-002',
    nis: '20260102',
    nama_lengkap: 'Dimas Satria Wibowo',
    nama_panggilan: 'Dimas',
    kelas: 'Primary B',
    foto_url: '',
    nama_wali: 'Bambang Wibowo, M.T',
    kontak_wali: '081398765432',
    status: 'aktif',
    catatan_khusus: 'Menunjukkan fokus tinggi pada latihan Practical Life (menuang air dan melipat serbet).'
  },
  {
    id: 's-003',
    nis: '20260103',
    nama_lengkap: 'Aisyah Humaira Putri',
    nama_panggilan: 'Aisyah',
    kelas: 'Calistung',
    foto_url: '',
    nama_wali: 'Rina Marlina, S.Farm',
    kontak_wali: '085712344321',
    status: 'aktif',
    catatan_khusus: 'Pengenalan fonik dan kartu angka berkembang pesat, aktif merespon lagu huruf.'
  },
  {
    id: 's-004',
    nis: '20260104',
    nama_lengkap: 'Kenzo Arsha Virendra',
    nama_panggilan: 'Kenzo',
    kelas: 'Primary A',
    foto_url: '',
    nama_wali: 'Aditya Virendra',
    kontak_wali: '081288990011',
    status: 'aktif',
    catatan_khusus: 'Eksplorasi matematika manik-manik emas (Golden Beads) berkembang pesat.'
  },
  {
    id: 's-005',
    nis: '20260105',
    nama_lengkap: 'Zahra Bilqis Maulida',
    nama_panggilan: 'Zahra',
    kelas: 'Primary B',
    foto_url: '',
    nama_wali: 'Ahmad Fauzi, S.E',
    kontak_wali: '081333445566',
    status: 'aktif',
    catatan_khusus: 'Komunikasi sosial ceria, senang membantu adik kelas di area Practical Life.'
  },
  {
    id: 's-006',
    nis: '20260106',
    nama_lengkap: 'Farhan Nur Hakim',
    nama_panggilan: 'Farhan',
    kelas: 'Montessori Class',
    foto_url: '',
    nama_wali: 'Ir. Hakim Prasetyo',
    kontak_wali: '081211223344',
    status: 'aktif',
    catatan_khusus: 'Konsentrasi tinggi pada aparatus Pink Tower dan Broad Stair.'
  }
];

export const useStudentStore = defineStore('student', () => {
  const students = ref<Siswa[]>([]);
  const selectedStudent = ref<Siswa | null>(null);
  const isDrawerOpen = ref(false);
  const isLoading = ref(false);
  const searchQuery = ref('');
  const selectedKelas = ref<string>('all');

  // Load from local storage or mock or Supabase
  async function loadStudents() {
    const cached = localStorage.getItem('kindera_students');
    if (cached) {
      try {
        students.value = JSON.parse(cached);
      } catch (e) {
        students.value = [...DEFAULT_SISWA];
      }
    } else {
      students.value = [...DEFAULT_SISWA];
      saveToCache();
    }

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const { data, error } = await supabase
        .from(getTableName('siswa'))
        .select('*')
        .order('nama_lengkap', { ascending: true });

      if (data && data.length > 0 && !error) {
        students.value = data;
        saveToCache();
      }
    } catch (err) {
      console.warn('Falling back to cached student list:', err);
    } finally {
      isLoading.value = false;
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_students', JSON.stringify(students.value));
  }

  const filteredStudents = computed(() => {
    return students.value.filter(s => {
      const matchQuery = !searchQuery.value ||
        s.nama_lengkap.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        s.nama_panggilan.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        s.nis.toLowerCase().includes(searchQuery.value.toLowerCase());

      const matchKelas = selectedKelas.value === 'all' || s.kelas === selectedKelas.value;
      return matchQuery && matchKelas;
    });
  });

  function openDossier(student: Siswa) {
    selectedStudent.value = student;
    isDrawerOpen.value = true;
  }

  function closeDossier() {
    isDrawerOpen.value = false;
  }

  async function addStudent(newStudent: Omit<Siswa, 'id'>) {
    const id = 's-' + Date.now();
    const created: Siswa = { ...newStudent, id };
    students.value.unshift(created);
    saveToCache();

    if (!isDemoMode) {
      try {
        await supabase.from(getTableName('siswa')).insert([created]);
      } catch (e) {
        console.error(e);
      }
    }
    return created;
  }

  async function updateStudent(id: string, updates: Partial<Siswa>) {
    const idx = students.value.findIndex(s => s.id === id);
    if (idx !== -1) {
      students.value[idx] = { ...students.value[idx], ...updates };
      if (selectedStudent.value?.id === id) {
        selectedStudent.value = { ...selectedStudent.value, ...updates };
      }
      saveToCache();

      if (!isDemoMode) {
        try {
          await supabase.from(getTableName('siswa')).update(updates).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }

  return {
    students,
    selectedStudent,
    isDrawerOpen,
    isLoading,
    searchQuery,
    selectedKelas,
    filteredStudents,
    loadStudents,
    openDossier,
    closeDossier,
    addStudent,
    updateStudent
  };
});
