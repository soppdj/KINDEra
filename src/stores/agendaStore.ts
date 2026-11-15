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
  created_at?: string;
}

const DEFAULT_AGENDA: AgendaItem[] = [
  {
    id: 'ag-1',
    judul: 'Supervisi Kelas Calistung & Area Bahasa',
    tanggal: new Date().toISOString().split('T')[0],
    waktu: '08:30 - 09:30',
    kategori: 'Supervisi',
    lokasi: 'Ruang Kelas Calistung',
    status: 'Akan Datang',
    keterangan: 'Fokus observasi kesiapan fonik anak dan demonstrasi kartu huruf sandpaper.'
  },
  {
    id: 'ag-2',
    judul: 'Wawancara & Observasi Mandiri Calon Siswa PPDB',
    tanggal: new Date(Date.now() + 3600000 * 24).toISOString().split('T')[0],
    waktu: '10:00 - 11:30',
    kategori: 'PPDB',
    lokasi: 'Ruang Kepala Sekolah',
    status: 'Akan Datang',
    keterangan: 'Observasi 2 calon murid bersama orang tua untuk TA 2026/2027.'
  },
  {
    id: 'ag-3',
    judul: 'Rapat Koordinasi Bulanan Yayasan',
    tanggal: new Date(Date.now() + 3600000 * 24 * 3).toISOString().split('T')[0],
    waktu: '13:00 - 15:00',
    kategori: 'Yayasan',
    lokasi: 'Ruang Rapat Utama',
    status: 'Akan Datang',
    keterangan: 'Pemaparan realisasi anggaran kas SPP, DSP, dan progres kuota PPDB.'
  },
  {
    id: 'ag-4',
    judul: 'Parenting & Sharing Session Montessori at Home',
    tanggal: new Date(Date.now() + 3600000 * 24 * 6).toISOString().split('T')[0],
    waktu: '09:00 - 11:00',
    kategori: 'Wali Murid',
    lokasi: 'Aula TK Khoirur Rooziqiin',
    status: 'Akan Datang',
    keterangan: 'Edukasi keselarasan kemandirian anak di sekolah dan di rumah.'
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
    toggleStatus,
    deleteAgenda
  };
});
