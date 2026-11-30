import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export interface Siswa {
  id: string;
  nis?: string | null;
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

export type NewSiswaPayload = Omit<Siswa, 'id' | 'created_at'>;

export const OFFICIAL_TK_CLASSES = [
  'Calistung',
  'Montessori Class',
  'Primary A',
  'Primary B'
] as const;

const REMOVED_CLASSES = new Set(['kelas 2', 'kelas 3', 'kelas 4', 'kelas 5', 'kelas 6']);
const TEMPLATE_DEMO_IDS = new Set(['s-001', 's-002', 's-003', 's-004', 's-005', 's-006']);
const TEMPLATE_DEMO_NIS = new Set(['20260101', '20260102', '20260103', '20260104', '20260105', '20260106']);
const TEMPLATE_DEMO_NAMES = new Set([
  'muhammad rayyan al-fatih',
  'dimas satria wibowo',
  'aisyah humaira putri',
  'kenzo arsha virendra',
  'zahra bilqis maulida',
  'farhan nur hakim'
]);

function isRemovedOrTemplateStudent(s: Partial<Siswa>): boolean {
  const kelasLower = (s.kelas || '').trim().toLowerCase();
  const namaLower = (s.nama_lengkap || '').trim().toLowerCase();
  const nisClean = (s.nis || '').trim();
  return (
    REMOVED_CLASSES.has(kelasLower) ||
    (s.id ? TEMPLATE_DEMO_IDS.has(s.id) : false) ||
    TEMPLATE_DEMO_NIS.has(nisClean) ||
    TEMPLATE_DEMO_NAMES.has(namaLower)
  );
}

function buildStudentRow(payload: NewSiswaPayload) {
  const nisClean = (payload.nis || '').trim();
  return {
    nis: nisClean && nisClean !== '0' && nisClean !== '-' ? nisClean : null,
    nama_lengkap: payload.nama_lengkap.trim(),
    nama_panggilan: payload.nama_panggilan.trim(),
    kelas: payload.kelas.trim(),
    foto_url: payload.foto_url || null,
    nama_wali: (payload.nama_wali || '').trim(),
    kontak_wali: (payload.kontak_wali || '').trim(),
    status: payload.status || 'aktif',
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

  /** Load students from Supabase (when configured) or local cache, removing any old template/removed classes. */
  async function loadStudents() {
    lastError.value = null;
    const cached = localStorage.getItem('kindera_students');
    if (cached) {
      try {
        const parsed: Siswa[] = JSON.parse(cached);
        students.value = parsed.filter(s => !isRemovedOrTemplateStudent(s));
        saveToCache();
      } catch {
        students.value = [];
      }
    } else {
      students.value = [];
    }

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const tableName = getTableName('siswa');
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('nama_lengkap', { ascending: true });

      if (error) {
        lastError.value = error.message;
        console.warn('Gagal memuat data siswa dari Supabase:', error.message);
        return;
      }

      if (data) {
        const toCleanupIds = data
          .filter(isRemovedOrTemplateStudent)
          .map(s => s.id)
          .filter(Boolean);

        if (toCleanupIds.length > 0) {
          await supabase.from(tableName).delete().in('id', toCleanupIds);
        }

        students.value = data.filter(s => !isRemovedOrTemplateStudent(s));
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
    return [...OFFICIAL_TK_CLASSES];
  });

  const filteredStudents = computed(() => {
    const q = searchQuery.value.toLowerCase().trim();
    return students.value.filter(s => {
      const matchQuery = !q ||
        (s.nama_lengkap || '').toLowerCase().includes(q) ||
        (s.nama_panggilan || '').toLowerCase().includes(q) ||
        (s.nis || '').toLowerCase().includes(q) ||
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

  /** Insert a single student to Supabase or local store. */
  async function addStudent(newStudent: NewSiswaPayload): Promise<Siswa> {
    if (isDemoMode) {
      const created: Siswa = { ...newStudent, id: 's-' + Date.now() };
      students.value.unshift(created);
      saveToCache();
      return created;
    }

    const { data, error } = await supabase
      .from(getTableName('siswa'))
      .insert([buildStudentRow(newStudent)])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const inserted = data as Siswa;
    students.value.unshift(inserted);
    saveToCache();
    return inserted;
  }

  /** Delete all current students (and their dependent pos/spp via cascade) before a clean re-import. */
  async function clearAllStudents() {
    if (!isDemoMode) {
      const { error } = await supabase
        .from(getTableName('siswa'))
        .delete()
        .not('id', 'is', null);
      if (error) {
        throw new Error(error.message);
      }
    }
    students.value = [];
    selectedStudent.value = null;
    isDrawerOpen.value = false;
    localStorage.removeItem('kindera_students');
  }

  /** Bulk insert students in batches to Supabase or local store. */
  async function bulkAddStudents(items: NewSiswaPayload[], replaceExisting = false): Promise<Siswa[]> {
    if (replaceExisting) {
      await clearAllStudents();
    }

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
      const chunk = items.slice(i, i + CHUNK_SIZE).map(buildStudentRow);
      const { data, error } = await supabase.from(tableName).insert(chunk).select();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        insertedAll.push(...(data as Siswa[]));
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
      const { error } = await supabase.from(getTableName('siswa')).update(updates).eq('id', id);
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
    clearAllStudents,
    bulkAddStudents,
    updateStudent,
    deleteStudent
  };
});
