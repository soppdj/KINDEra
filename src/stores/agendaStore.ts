import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type AgendaKategori = 'Supervisi' | 'Wali Murid' | 'Yayasan' | 'PPDB' | 'Akademik' | 'Lainnya';
export type AgendaStatus = 'Akan Datang' | 'Selesai' | 'Ditunda';

export interface AgendaItem {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string;   // HH:mm
  kategori: AgendaKategori;
  lokasi: string;
  status: AgendaStatus;
  keterangan?: string;
  file_url?: string;
  file_nama?: string;
  created_at?: string;
}

const DEFAULT_AGENDA: AgendaItem[] = [
  {
    id: 'ag-1',
    judul: 'Supervisi Kelas Calistung & Area Bahasa Montessori',
    tanggal: '2026-11-15',
    waktu: '08:30 - 09:30',
    kategori: 'Supervisi',
    lokasi: 'Ruang Kelas Calistung',
    status: 'Selesai',
    keterangan: 'Observasi Three-Period Lesson kartu sandpaper letters dan kesiapan fonik anak.',
    file_url: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Dokumentasi-Supervisi-15Nov.pdf'
  },
  {
    id: 'ag-2',
    judul: 'Wawancara & Observasi Mandiri Calon Siswa PPDB Gelombang 1',
    tanggal: '2026-11-18',
    waktu: '10:00 - 11:30',
    kategori: 'PPDB',
    lokasi: 'Ruang Kepala Sekolah',
    status: 'Akan Datang',
    keterangan: 'Observasi 2 calon murid bersama wali murid untuk TA 2026/2027.',
    file_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Form-Observasi-PPDB.pdf'
  },
  {
    id: 'ag-3',
    judul: 'Rapat Koordinasi Bulanan Pengurus Yayasan',
    tanggal: '2026-11-20',
    waktu: '13:00 - 15:00',
    kategori: 'Yayasan',
    lokasi: 'Ruang Rapat Utama',
    status: 'Akan Datang',
    keterangan: 'Pemaparan realisasi kas SPP, DSP termin masuk, dan peremajaan aparatus Montessori.',
    file_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Notulen-Rapat-Yayasan-Nov.pdf'
  },
  {
    id: 'ag-4',
    judul: 'Parenting & Sharing Session Montessori at Home',
    tanggal: '2026-11-25',
    waktu: '09:00 - 11:00',
    kategori: 'Wali Murid',
    lokasi: 'Aula TK Khoirur Rooziqiin',
    status: 'Akan Datang',
    keterangan: 'Edukasi keselarasan kemandirian practical life anak di rumah dan sekolah.',
    file_url: '',
    file_nama: ''
  },
  {
    id: 'ag-5',
    judul: 'Supervisi Praktik Sensori & Matematika Golden Beads',
    tanggal: '2026-10-14',
    waktu: '08:00 - 09:30',
    kategori: 'Supervisi',
    lokasi: 'Kelas Primary A',
    status: 'Selesai',
    keterangan: 'Evaluasi pengenalan desimal konkret manik emas untuk anak usia 4-5 tahun.',
    file_url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Lembar-Evaluasi-Sensori-Okt.pdf'
  },
  {
    id: 'ag-6',
    judul: 'Rapat Evaluasi Triwulan Tenaga Pendidik & TU',
    tanggal: '2026-10-28',
    waktu: '13:30 - 15:30',
    kategori: 'Akademik',
    lokasi: 'Ruang Guru',
    status: 'Selesai',
    keterangan: 'Penyelarasan RPP mingguan dan laporan perkembangan capaian motorik anak.',
    file_url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Notulen-Evaluasi-Guru-Okt.pdf'
  },
  {
    id: 'ag-7',
    judul: 'Kunjungan Edukatif & Outing Class Kebun Tanaman',
    tanggal: '2026-09-16',
    waktu: '07:30 - 11:30',
    kategori: 'Akademik',
    lokasi: 'Kebun Tanaman Herbal Lembang',
    status: 'Selesai',
    keterangan: 'Kegiatan luar kelas pengenalan botani dan cinta alam sesuai kurikulum fitrah.',
    file_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Dokumentasi-Outing-Sep.pdf'
  },
  {
    id: 'ag-8',
    judul: 'Supervisi Fasilitas Sarpras & Kebersihan Sentra Bermain',
    tanggal: '2026-08-12',
    waktu: '09:00 - 10:30',
    kategori: 'Supervisi',
    lokasi: 'Area Playground Outdoor',
    status: 'Selesai',
    keterangan: 'Pemeriksaan keamanan matras rumput sintetis dan perbaikan perosotan kayu.',
    file_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Berita-Acara-Sarpras-Agu.pdf'
  },
  {
    id: 'ag-9',
    judul: 'Orientasi & Masa Adaptasi Murid Baru TA 2026/2027',
    tanggal: '2026-07-15',
    waktu: '08:00 - 10:00',
    kategori: 'Akademik',
    lokasi: 'Aula Sekolah',
    status: 'Selesai',
    keterangan: 'Pengenalan lingkungan sekolah, guru pendamping, dan aparatus dasar.',
    file_url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
    file_nama: 'Laporan-Orientasi-Juli.pdf'
  }
];

export const useAgendaStore = defineStore('agenda', () => {
  const agendaList = ref<AgendaItem[]>([]);
  const selectedKategori = ref<string>('all');
  const selectedStatus = ref<string>('all');

  function loadAgenda() {
    const cached = localStorage.getItem('kindera_agenda');
    if (cached) {
      try {
        agendaList.value = JSON.parse(cached);
      } catch (e) {
        agendaList.value = [...DEFAULT_AGENDA];
      }
    } else {
      agendaList.value = [...DEFAULT_AGENDA];
      saveToCache();
    }
  }

  function saveToCache() {
    localStorage.setItem('kindera_agenda', JSON.stringify(agendaList.value));
  }

  const filteredAgenda = computed(() => {
    return agendaList.value.filter(item => {
      const matchKat = selectedKategori.value === 'all' || item.kategori === selectedKategori.value;
      const matchStat = selectedStatus.value === 'all' || item.status === selectedStatus.value;
      return matchKat && matchStat;
    }).sort((a, b) => new Date(a.tanggal + ' ' + (a.waktu.split(' ')[0] || '00:00')).getTime() - new Date(b.tanggal + ' ' + (b.waktu.split(' ')[0] || '00:00')).getTime());
  });

  const todayCount = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return agendaList.value.filter(a => a.tanggal === today).length;
  });

  function addAgenda(item: Omit<AgendaItem, 'id' | 'created_at'>) {
    const created: AgendaItem = {
      ...item,
      id: 'ag-' + Date.now(),
      created_at: new Date().toISOString()
    };
    agendaList.value.push(created);
    saveToCache();
    return created;
  }

  function toggleStatus(id: string) {
    const item = agendaList.value.find(a => a.id === id);
    if (item) {
      item.status = item.status === 'Selesai' ? 'Akan Datang' : 'Selesai';
      saveToCache();
    }
  }

  function updateAgenda(id: string, updates: Partial<AgendaItem>) {
    const idx = agendaList.value.findIndex(a => a.id === id);
    if (idx !== -1) {
      agendaList.value[idx] = { ...agendaList.value[idx], ...updates };
      saveToCache();
    }
  }

  function deleteAgenda(id: string) {
    agendaList.value = agendaList.value.filter(a => a.id !== id);
    saveToCache();
  }

  return {
    agendaList,
    selectedKategori,
    selectedStatus,
    filteredAgenda,
    todayCount,
    loadAgenda,
    addAgenda,
    updateAgenda,
    toggleStatus,
    deleteAgenda
  };
});
