import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export interface Siswa {
  id: string;
  nis?: string | null;
  nisn?: string | null;
  nama_lengkap: string;
  nama_panggilan: string;
  kelas: 'Calistung' | 'Montessori Class' | 'Primary A' | 'Primary B' | string;
  jenis_kelamin?: string;
  foto_url?: string;
  nama_wali: string;
  kontak_wali: string;
  status: 'aktif' | 'non-aktif' | 'alumni';
  status_inklusif?: string;
  kategori_biaya?: string;
  catatan_khusus?: string;
  created_at?: string;
}

export type NewSiswaPayload = Omit<Siswa, 'id' | 'created_at'>;

const DEFAULT_CLASSES = ['Calistung', 'Montessori Class', 'Primary A', 'Primary B'];

const DEFAULT_SISWA: Siswa[] = [
  {
    id: 's-001',
    nis: '20260101',
    nama_lengkap: 'Muhammad Rayyan Al-Fatih',
    nama_panggilan: 'Rayyan',
    kelas: 'Primary A',
    jenis_kelamin: 'L',
    foto_url: '',
    nama_wali: 'dr. Hendra Pratama',
    kontak_wali: '081234567890',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Sangat menyukai aparatus Silinder Sensori Montessori, mandiri saat makan siang.'
  },
  {
    id: 's-002',
    nis: '20260102',
    nama_lengkap: 'Dimas Satria Wibowo',
    nama_panggilan: 'Dimas',
    kelas: 'Primary B',
    jenis_kelamin: 'L',
    foto_url: '',
    nama_wali: 'Bambang Wibowo, M.T',
    kontak_wali: '081398765432',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Menunjukkan fokus tinggi pada latihan Practical Life (menuang air dan melipat serbet).'
  },
  {
    id: 's-003',
    nis: '20260103',
    nama_lengkap: 'Aisyah Humaira Putri',
    nama_panggilan: 'Aisyah',
    kelas: 'Calistung',
    jenis_kelamin: 'P',
    foto_url: '',
    nama_wali: 'Rina Marlina, S.Farm',
    kontak_wali: '085712344321',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Pengenalan fonik dan kartu angka berkembang pesat, aktif merespon lagu huruf.'
  },
  {
    id: 's-004',
    nis: '20260104',
    nama_lengkap: 'Kenzo Arsha Virendra',
    nama_panggilan: 'Kenzo',
    kelas: 'Primary A',
    jenis_kelamin: 'L',
    foto_url: '',
    nama_wali: 'Aditya Virendra',
    kontak_wali: '081288990011',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Eksplorasi matematika manik-manik emas (Golden Beads) berkembang pesat.'
  },
  {
    id: 's-005',
    nis: '20260105',
    nama_lengkap: 'Zahra Bilqis Maulida',
    nama_panggilan: 'Zahra',
    kelas: 'Primary B',
    jenis_kelamin: 'P',
    foto_url: '',
    nama_wali: 'Ahmad Fauzi, S.E',
    kontak_wali: '081333445566',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Komunikasi sosial ceria, senang membantu adik kelas di area Practical Life.'
  },
  {
    id: 's-006',
    nis: '20260106',
    nama_lengkap: 'Farhan Nur Hakim',
    nama_panggilan: 'Farhan',
    kelas: 'Montessori Class',
    jenis_kelamin: 'L',
    foto_url: '',
    nama_wali: 'Ir. Hakim Prasetyo',
    kontak_wali: '081211223344',
    status: 'aktif',
    status_inklusif: 'Tidak',
    kategori_biaya: 'Reguler',
    catatan_khusus: 'Konsentrasi tinggi pada aparatus Pink Tower dan Broad Stair.'
  }
];

function isMissingColumnError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === 'PGRST204' || code === '42703' || msg.includes('column') || msg.includes('schema cache');
}

function buildBaseStudentRow(payload: NewSiswaPayload) {
  const extraNotes: string[] = [];
  if (payload.jenis_kelamin) extraNotes.push(`JK: ${payload.jenis_kelamin}`);
  if (payload.nisn && payload.nisn !== '0') extraNotes.push(`NISN: ${payload.nisn}`);
  if (payload.status_inklusif && payload.status_inklusif !== 'Tidak') {
    extraNotes.push(`Inklusif: ${payload.status_inklusif}`);
  }
  if (payload.kategori_biaya) extraNotes.push(`Biaya: ${payload.kategori_biaya}`);

  const mergedNotes = [payload.catatan_khusus, extraNotes.join(' • ')].filter(Boolean).join(' | ');

  return {
    nis: payload.nis && payload.nis !== '0' ? payload.nis : null,
    nama_lengkap: payload.nama_lengkap,
    nama_panggilan: payload.nama_panggilan,
    kelas: payload.kelas,
    foto_url: payload.foto_url || null,
    nama_wali: payload.nama_wali || '',
    kontak_wali: payload.kontak_wali || '',
    status: payload.status || 'aktif',
    catatan_khusus: mergedNotes || null
  };
}

function buildFullStudentRow(payload: NewSiswaPayload) {
  return {
    nis: payload.nis && payload.nis !== '0' ? payload.nis : null,
    nisn: payload.nisn && payload.nisn !== '0' ? payload.nisn : null,
    nama_lengkap: payload.nama_lengkap,
    nama_panggilan: payload.nama_panggilan,
    kelas: payload.kelas,
    jenis_kelamin: payload.jenis_kelamin || null,
    foto_url: payload.foto_url || null,
    nama_wali: payload.nama_wali || '',
    kontak_wali: payload.kontak_wali || '',
    status: payload.status || 'aktif',
    status_inklusif: payload.status_inklusif || 'Tidak',
    kategori_biaya: payload.kategori_biaya || 'Reguler',
    catatan_khusus: payload.catatan_khusus || null
  };
}

export const useStudentStore = defineStore('student', () => {
  const students = ref<Siswa[]>([]);
  const selectedStudent = ref<Siswa | null>(null);
  const isDrawerOpen = ref(false);
  const isLoading = ref(false);
  const lastError = ref<string | null>(null);
  const searchQuery = ref('');
  const selectedKelas = ref<string>('all');

  /** Load students from Supabase (when configured) or local cache/demo data. */
  async function loadStudents() {
    lastError.value = null;
    const cached = localStorage.getItem('kindera_students');
    if (cached) {
      try {
        students.value = JSON.parse(cached);
      } catch {
        students.value = isDemoMode ? [...DEFAULT_SISWA] : [];
      }
    } else if (isDemoMode) {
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

      if (error) {
        lastError.value = error.message;
        console.warn('Gagal memuat data siswa dari Supabase:', error.message);
        return;
      }

      if (data) {
        students.value = data;
        saveToCache();
      }
    } catch (err: any) {
      lastError.value = err?.message || 'Gagal terhubung ke Supabase';
      console.warn('Falling back to cached student list:', err);
    } finally {
      isLoading.value = false;
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_students', JSON.stringify(students.value));
  }

  const availableClasses = computed(() => {
    const classSet = new Set<string>(DEFAULT_CLASSES);
    for (const s of students.value) {
      if (s.kelas && s.kelas.trim()) {
        classSet.add(s.kelas.trim());
      }
    }
    return Array.from(classSet).sort((a, b) => a.localeCompare(b, 'id'));
  });

  const filteredStudents = computed(() => {
    const q = searchQuery.value.toLowerCase().trim();
    return students.value.filter(s => {
      const matchQuery = !q ||
        (s.nama_lengkap || '').toLowerCase().includes(q) ||
        (s.nama_panggilan || '').toLowerCase().includes(q) ||
        (s.nis || '').toLowerCase().includes(q) ||
        (s.nisn || '').toLowerCase().includes(q) ||
        (s.nama_wali || '').toLowerCase().includes(q);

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

  /** Insert a single student to Supabase or local demo store. */
  async function addStudent(newStudent: NewSiswaPayload): Promise<Siswa> {
    if (isDemoMode) {
      const created: Siswa = { ...newStudent, id: 's-' + Date.now() };
      students.value.unshift(created);
      saveToCache();
      return created;
    }

    const tableName = getTableName('siswa');
    let res = await supabase.from(tableName).insert([buildFullStudentRow(newStudent)]).select().single();

    if (res.error && isMissingColumnError(res.error)) {
      res = await supabase.from(tableName).insert([buildBaseStudentRow(newStudent)]).select().single();
    }

    if (res.error) {
      throw new Error(res.error.message);
    }

    const inserted = res.data as Siswa;
    students.value.unshift(inserted);
    saveToCache();
    return inserted;
  }

  /** Bulk insert students in batches to Supabase (with automatic fallback for base columns) or demo store. */
  async function bulkAddStudents(items: NewSiswaPayload[]): Promise<Siswa[]> {
    if (items.length === 0) return [];

    if (isDemoMode) {
      const createdList: Siswa[] = items.map((item, idx) => ({
        ...item,
        id: `s-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        created_at: new Date().toISOString()
      }));
      students.value = [...createdList, ...students.value];
      saveToCache();
      return createdList;
    }

    const tableName = getTableName('siswa');
    const CHUNK_SIZE = 50;
    const insertedAll: Siswa[] = [];

    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      let res = await supabase.from(tableName).insert(chunk.map(buildFullStudentRow)).select();

      if (res.error && isMissingColumnError(res.error)) {
        res = await supabase.from(tableName).insert(chunk.map(buildBaseStudentRow)).select();
      }

      if (res.error) {
        throw new Error(res.error.message);
      }

      if (res.data) {
        insertedAll.push(...(res.data as Siswa[]));
      }
    }

    await loadStudents();
    return insertedAll;
  }

  async function updateStudent(id: string, updates: Partial<Siswa>) {
    const idx = students.value.findIndex(s => s.id === id);
    if (idx === -1) return;

    const updatedLocal = { ...students.value[idx], ...updates };
    students.value[idx] = updatedLocal;
    if (selectedStudent.value?.id === id) {
      selectedStudent.value = updatedLocal;
    }
    saveToCache();

    if (!isDemoMode) {
      const tableName = getTableName('siswa');
      const { error } = await supabase.from(tableName).update(updates).eq('id', id);
      if (error) {
        console.error('Gagal memperbarui siswa:', error);
      }
    }
  }

  async function deleteStudent(id: string) {
    if (!isDemoMode) {
      const { error } = await supabase.from(getTableName('siswa')).delete().eq('id', id);
      if (error) {
        throw new Error(error.message);
      }
    }
    students.value = students.value.filter(s => s.id !== id);
    if (selectedStudent.value?.id === id) {
      selectedStudent.value = null;
      isDrawerOpen.value = false;
    }
    saveToCache();
  }

  return {
    students,
    selectedStudent,
    isDrawerOpen,
    isLoading,
    lastError,
    searchQuery,
    selectedKelas,
    availableClasses,
    filteredStudents,
    loadStudents,
    openDossier,
    closeDossier,
    addStudent,
    bulkAddStudents,
    updateStudent,
    deleteStudent
  };
});
