<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
            Arsip & Riwayat Agenda
          </span>
          <span class="text-xs text-slate-400">•</span>
          <span class="text-xs font-semibold text-slate-600">Kendali Eksekutif</span>
        </div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900 mt-1">History Agenda Sekolah</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Rekapitulasi seluruh agenda kepala sekolah yang terorganisir rapi dan dapat ditinjau berdasarkan bulan
        </p>
      </div>

      <!-- View Switcher Tabs -->
      <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
        <button
          @click="activeView = 'agenda'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
          :class="[
            activeView === 'agenda'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          ]"
        >
          <Calendar class="w-3.5 h-3.5 text-emerald-600" />
          <span>History Agenda</span>
        </button>
        <button
          @click="activeView = 'audit'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
          :class="[
            activeView === 'audit'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          ]"
        >
          <Activity class="w-3.5 h-3.5 text-sky-600" />
          <span>Log Audit Sistem</span>
        </button>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- VIEW 1: HISTORY AGENDA (FORMAT UTAMA SESUAI MASTER SKETSA)      -->
    <!-- ============================================================== -->
    <div v-if="activeView === 'agenda'" class="space-y-4">
      <!-- Filter Bar: Bulan & Tahun + Search -->
      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <!-- Filter Bulan & Tahun -->
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar class="w-4 h-4 text-emerald-600" /> Bulan:
            </span>
            <select 
              v-model="selectedBulan" 
              class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              <option value="all">Semua Bulan</option>
              <option v-for="(bln, idx) in monthsList" :key="bln" :value="idx + 1">
                {{ bln }}
              </option>
            </select>
          </div>

          <div class="flex items-center gap-1.5">
            <select 
              v-model.number="selectedTahun" 
              class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              <option :value="2025">2025</option>
              <option :value="2026">2026</option>
              <option :value="2027">2027</option>
            </select>
          </div>

          <!-- Quick status filter -->
          <div class="hidden lg:flex items-center gap-1 pl-2 border-l border-slate-200 text-xs">
            <button
              v-for="st in ['all', 'Selesai', 'Akan Datang']"
              :key="st"
              @click="filterStatus = st"
              class="px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors"
              :class="[
                filterStatus === st 
                  ? 'bg-slate-900 text-white' 
                  : 'text-slate-600 hover:bg-slate-100'
              ]"
            >
              {{ st === 'all' ? 'Semua Status' : st }}
            </button>
          </div>
        </div>

        <!-- Search & Add Agenda Button -->
        <div class="flex items-center gap-2">
          <div class="relative w-full sm:w-56">
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              v-model="searchAgendaQuery" 
              type="text" 
              placeholder="Cari agenda / kegiatan..."
              class="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            @click="openAddAgendaModal"
            type="button"
            class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Agenda</span>
          </button>
        </div>
      </div>

      <!-- Quick Metrics Summary -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span class="text-[10px] font-bold uppercase text-slate-400">Total Agenda</span>
            <p class="text-lg font-bold text-slate-900">{{ filteredAgendaList.length }} Kegiatan</p>
          </div>
          <div class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
            <Calendar class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span class="text-[10px] font-bold uppercase text-slate-400">Agenda Selesai</span>
            <p class="text-lg font-bold text-emerald-700">{{ agendaSelesaiCount }} Selesai</p>
          </div>
          <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
            <CheckCircle2 class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span class="text-[10px] font-bold uppercase text-slate-400">Akan Datang</span>
            <p class="text-lg font-bold text-sky-700">{{ agendaMendatangCount }} Jadwal</p>
          </div>
          <div class="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs">
            <Clock class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span class="text-[10px] font-bold uppercase text-slate-400">Berkas Lampiran</span>
            <p class="text-lg font-bold text-indigo-700">{{ agendaWithFileCount }} Berkas</p>
          </div>
          <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
            <Paperclip class="w-4 h-4" />
          </div>
        </div>
      </div>

      <!-- Main History Table: No. | Agenda | Status | Link file -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th class="py-3 px-4 w-16 text-center">No.</th>
                <th class="py-3 px-4 min-w-[280px]">Agenda</th>
                <th class="py-3 px-4 w-36 text-center">Status</th>
                <th class="py-3 px-4 w-52">Link File</th>
                <th class="py-3 px-4 w-28 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="filteredAgendaList.length === 0">
                <td colspan="5" class="py-12 text-center text-slate-400">
                  <div class="max-w-xs mx-auto space-y-1">
                    <Calendar class="w-8 h-8 text-slate-300 mx-auto" />
                    <p class="font-semibold text-slate-700">Tidak ada agenda pada periode ini</p>
                    <p class="text-[11px] text-slate-400">Pilih bulan lain atau klik "Tambah Agenda" untuk membuat agenda baru.</p>
                  </div>
                </td>
              </tr>

              <tr 
                v-for="(item, index) in filteredAgendaList" 
                :key="item.id"
                class="hover:bg-slate-50/70 transition-colors group"
              >
                <!-- 1. No. -->
                <td class="py-3.5 px-4 text-center font-bold text-slate-500">
                  {{ index + 1 }}
                </td>

                <!-- 2. Agenda -->
                <td class="py-3.5 px-4">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-bold text-slate-900 text-sm">
                        {{ item.judul }}
                      </span>
                      <span 
                        class="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                        :class="getKategoriBadgeClass(item.kategori)"
                      >
                        {{ item.kategori }}
                      </span>
                    </div>

                    <div class="flex items-center gap-3 text-slate-500 text-[11px]">
                      <span class="flex items-center gap-1 text-slate-700 font-medium">
                        <Calendar class="w-3 h-3 text-slate-400" />
                        {{ formatDateIndo(item.tanggal) }}
                      </span>
                      <span>•</span>
                      <span class="flex items-center gap-1">
                        <Clock class="w-3 h-3 text-slate-400" />
                        {{ item.waktu || 'Fleksibel' }}
                      </span>
                      <span v-if="item.lokasi">•</span>
                      <span v-if="item.lokasi" class="flex items-center gap-1 text-slate-600 truncate max-w-[200px]">
                        <MapPin class="w-3 h-3 text-slate-400" />
                        {{ item.lokasi }}
                      </span>
                    </div>

                    <p v-if="item.keterangan" class="text-[11px] text-slate-500 italic mt-0.5 leading-relaxed">
                      "{{ item.keterangan }}"
                    </p>
                  </div>
                </td>

                <!-- 3. Status -->
                <td class="py-3.5 px-4 text-center">
                  <button
                    @click="agendaStore.toggleStatus(item.id)"
                    type="button"
                    title="Klik untuk ubah status"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all hover:scale-105 shadow-2xs border"
                    :class="[
                      item.status === 'Selesai' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                        : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                    ]"
                  >
                    <CheckCircle2 v-if="item.status === 'Selesai'" class="w-3.5 h-3.5 text-emerald-600" />
                    <Clock v-else class="w-3.5 h-3.5 text-amber-600" />
                    <span>{{ item.status }}</span>
                  </button>
                </td>

                <!-- 4. Link file -->
                <td class="py-3.5 px-4">
                  <div v-if="item.file_url" class="flex items-center gap-1.5">
                    <a 
                      :href="item.file_url" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs border border-indigo-200 transition-colors max-w-[180px] truncate"
                      :title="item.file_nama || 'Buka Berkas Lampiran'"
                    >
                      <Paperclip class="w-3.5 h-3.5 shrink-0 text-indigo-600" />
                      <span class="truncate">{{ item.file_nama || 'Lihat Berkas' }}</span>
                      <ExternalLink class="w-3 h-3 shrink-0 text-indigo-400" />
                    </a>
                    <button
                      @click="openFileModal(item)"
                      type="button"
                      class="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                      title="Ganti / Edit Berkas"
                    >
                      <Pencil class="w-3 h-3" />
                    </button>
                  </div>

                  <div v-else>
                    <button
                      @click="openFileModal(item)"
                      type="button"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-emerald-700 transition-colors py-1 px-2 rounded hover:bg-emerald-50 border border-dashed border-slate-200"
                    >
                      <Plus class="w-3 h-3" />
                      <span>Tautkan File</span>
                    </button>
                  </div>
                </td>

                <!-- 5. Aksi -->
                <td class="py-3.5 px-4 text-right">
                  <div class="flex items-center justify-end gap-1">
                    <button 
                      @click="openEditAgendaModal(item)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                      title="Edit Agenda"
                    >
                      <Pencil class="w-3.5 h-3.5" />
                    </button>
                    <button 
                      @click="promptDeleteAgenda(item)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Hapus Agenda"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- VIEW 2: AUDIT LOG TRANSAKSI & BOT SISTEM (AUDIT TRAIL)          -->
    <!-- ============================================================== -->
    <div v-else class="space-y-4">
      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            v-for="cat in auditCategories"
            :key="cat.value"
            @click="activeAuditCategory = cat.value"
            class="px-3 py-1.5 rounded-lg font-semibold transition-all"
            :class="[
              activeAuditCategory === cat.value
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            ]"
          >
            {{ cat.label }}
          </button>
        </div>

        <div class="relative w-full sm:w-64">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            v-model="searchAuditQuery" 
            type="text" 
            placeholder="Cari log transaksi..."
            class="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden divide-y divide-slate-100">
        <div 
          v-for="log in filteredAuditLogs" 
          :key="log.id"
          class="p-4 sm:p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors"
        >
          <div 
            class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
            :class="getIconBoxClass(log.channel)"
          >
            <component :is="log.icon" class="w-5 h-5" />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  :class="getChannelTagClass(log.channel)"
                >
                  {{ log.channel }}
                </span>
                <span class="text-xs font-bold text-slate-900">{{ log.title }}</span>
              </div>
              <span class="text-[11px] text-slate-400 font-mono">{{ log.timeFormatted }}</span>
            </div>

            <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ log.desc }}</p>

            <div v-if="log.amount" class="mt-2">
              <span class="font-bold text-emerald-700 text-xs">
                Rp {{ log.amount.toLocaleString('id-ID') }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="filteredAuditLogs.length === 0" class="py-12 text-center text-slate-400 text-xs">
          Tidak ada data audit log yang sesuai pencarian.
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 1: TAUTKAN / EDIT LINK FILE AGENDA                        -->
    <!-- ============================================================== -->
    <div 
      v-if="isFileModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isFileModalOpen = false"
    >
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Tautkan Berkas Agenda</h3>
            <p class="text-xs text-slate-500 mt-0.5">Lampirkan notulen rapat, lembar supervisi, atau dokumentasi kegiatan</p>
          </div>
          <button @click="isFileModalOpen = false" class="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveFileLink" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Berkas</label>
            <input 
              v-model="formFile.nama" 
              type="text" 
              placeholder="Contoh: Notulen-Rapat-15Nov.pdf"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              required
            />
          </div>

          <!-- Mode Pilihan: Link URL atau Upload Berkas -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="text-xs font-semibold text-slate-700">Sumber Dokumen</label>
              <div class="flex items-center gap-1 text-[11px] bg-slate-100 p-0.5 rounded-lg">
                <button
                  type="button"
                  @click="fileSourceMode = 'url'"
                  class="px-2 py-0.5 rounded font-semibold transition-all"
                  :class="fileSourceMode === 'url' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'"
                >
                  Link URL
                </button>
                <button
                  type="button"
                  @click="fileSourceMode = 'upload'"
                  class="px-2 py-0.5 rounded font-semibold transition-all"
                  :class="fileSourceMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'"
                >
                  Upload File
                </button>
              </div>
            </div>

            <div v-if="fileSourceMode === 'url'">
              <input 
                v-model="formFile.url" 
                type="url" 
                placeholder="https://drive.google.com/... atau https://..."
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs" 
                required
              />
              <p class="text-[10px] text-slate-400 mt-1">Masukkan tautan Google Drive, Dropbox, atau Cloud Storage.</p>
            </div>

            <div v-else class="space-y-1.5">
              <input 
                type="file" 
                accept="application/pdf,image/*,.doc,.docx"
                @change="handleFileUpload" 
                class="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
              <p class="text-[10px] text-slate-400">Format PDF, Foto JPG/PNG, atau Dokumen Word</p>
            </div>
          </div>

          <div v-if="formFile.url" class="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
            <span class="text-xs text-emerald-800 font-semibold truncate max-w-[260px]">✓ Berkas siap ditautkan</span>
            <button 
              type="button" 
              @click="clearFileAttachment" 
              class="text-xs text-rose-600 hover:underline font-semibold"
            >
              Hapus
            </button>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button 
              @click="isFileModalOpen = false" 
              type="button" 
              class="px-3.5 py-1.5 text-xs text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button 
              type="submit" 
              class="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs transition-colors"
            >
              Simpan Link File
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 2: FORM TAMBAH / EDIT AGENDA                              -->
    <!-- ============================================================== -->
    <div 
      v-if="isAgendaModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isAgendaModalOpen = false"
    >
      <div class="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 overflow-y-auto max-h-[90vh]">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">
              {{ isEditingAgenda ? 'Edit Agenda Sekolah' : 'Tambah Agenda Baru' }}
            </h3>
            <p class="text-xs text-slate-500">
              Jadwalkan kegiatan supervisi, rapat yayasan, kesiswaan, atau pertemuan eksekutif
            </p>
          </div>
          <button @click="isAgendaModalOpen = false" class="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="submitAgendaForm" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Agenda</label>
            <input 
              v-model="formAgenda.judul" 
              type="text" 
              placeholder="Contoh: Supervisi Pembelajaran Sentra Practical Life"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              required
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
              <input 
                v-model="formAgenda.tanggal" 
                type="date" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
                required
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Waktu</label>
              <input 
                v-model="formAgenda.waktu" 
                type="text" 
                placeholder="Contoh: 08:30 - 10:00"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select 
                v-model="formAgenda.kategori" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Supervisi">Supervisi</option>
                <option value="Wali Murid">Wali Murid</option>
                <option value="Yayasan">Yayasan</option>
                <option value="PPDB">PPDB</option>
                <option value="Akademik">Akademik</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select 
                v-model="formAgenda.status" 
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Akan Datang">Akan Datang</option>
                <option value="Selesai">Selesai</option>
                <option value="Ditunda">Ditunda</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Lokasi</label>
            <input 
              v-model="formAgenda.lokasi" 
              type="text" 
              placeholder="Contoh: Ruang Kelas Calistung / Aula Sekolah"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" 
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Keterangan / Catatan Tambahan</label>
            <textarea 
              v-model="formAgenda.keterangan" 
              rows="2"
              placeholder="Catatan tujuan atau poin penting agenda..."
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            ></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button 
              @click="isAgendaModalOpen = false" 
              type="button" 
              class="px-3.5 py-1.5 text-xs text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button 
              type="submit" 
              class="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs transition-colors"
            >
              {{ isEditingAgenda ? 'Simpan Perubahan' : 'Tambahkan Agenda' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- MODAL 3: KONFIRMASI HAPUS AGENDA                               -->
    <!-- ============================================================== -->
    <div 
      v-if="isDeleteAgendaModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      @click.self="isDeleteAgendaModalOpen = false"
    >
      <div class="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center">
        <div class="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <Trash2 class="w-6 h-6" />
        </div>
        <h3 class="text-base font-bold text-slate-900 mb-1">Hapus Agenda?</h3>
        <p class="text-xs text-slate-500 mb-4">
          Agenda "<span class="font-bold text-slate-800">{{ agendaToDelete?.judul }}</span>" akan dihapus secara permanen dari daftar riwayat.
        </p>
        <div class="flex items-center justify-center gap-2">
          <button 
            @click="isDeleteAgendaModalOpen = false" 
            class="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Batal
          </button>
          <button 
            @click="executeDeleteAgenda" 
            class="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-xs"
          >
            Ya, Hapus Agenda
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { 
  Calendar, 
  Search, 
  Plus, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Paperclip, 
  ExternalLink, 
  Pencil, 
  Trash2, 
  X,
  Activity,
  Send,
  CreditCard,
  Users,
  BookOpen
} from 'lucide-vue-next';
import { useAgendaStore, type AgendaItem, type AgendaKategori, type AgendaStatus } from '@/stores/agendaStore';
import { useFinanceStore } from '@/stores/financeStore';
import { useStudentStore } from '@/stores/studentStore';
import { useJournalStore } from '@/stores/journalStore';
import { usePpdbStore } from '@/stores/ppdbStore';

const agendaStore = useAgendaStore();
const financeStore = useFinanceStore();
const studentStore = useStudentStore();
const journalStore = useJournalStore();
const ppdbStore = usePpdbStore();

onMounted(() => {
  agendaStore.loadAgenda();
});

const activeView = ref<'agenda' | 'audit'>('agenda');

const monthsList = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// Default to current month & current year
const currentMonthNumber = new Date().getMonth() + 1;
const selectedBulan = ref<number | 'all'>(currentMonthNumber);
const selectedTahun = ref<number>(new Date().getFullYear());
const filterStatus = ref<string>('all');
const searchAgendaQuery = ref('');

// Filtered Agenda List
const filteredAgendaList = computed(() => {
  return agendaStore.agendaList.filter(item => {
    const itemDate = new Date(item.tanggal);
    const itemMonth = itemDate.getMonth() + 1;
    const itemYear = itemDate.getFullYear();

    const matchBulan = selectedBulan.value === 'all' || itemMonth === selectedBulan.value;
    const matchTahun = itemYear === selectedTahun.value;
    const matchStatus = filterStatus.value === 'all' || item.status === filterStatus.value;

    const q = searchAgendaQuery.value.toLowerCase().trim();
    const matchQuery = !q || 
      item.judul.toLowerCase().includes(q) || 
      (item.keterangan && item.keterangan.toLowerCase().includes(q)) ||
      (item.lokasi && item.lokasi.toLowerCase().includes(q)) ||
      item.kategori.toLowerCase().includes(q);

    return matchBulan && matchTahun && matchStatus && matchQuery;
  }).sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());
});

const agendaSelesaiCount = computed(() => {
  return filteredAgendaList.value.filter(a => a.status === 'Selesai').length;
});

const agendaMendatangCount = computed(() => {
  return filteredAgendaList.value.filter(a => a.status !== 'Selesai').length;
});

const agendaWithFileCount = computed(() => {
  return filteredAgendaList.value.filter(a => Boolean(a.file_url)).length;
});

function formatDateIndo(dateStr: string) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

function getKategoriBadgeClass(kategori: AgendaKategori) {
  switch (kategori) {
    case 'Supervisi':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Yayasan':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'PPDB':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Wali Murid':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Akademik':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

// ============================================================================
// Modal File Attachment
// ============================================================================
const isFileModalOpen = ref(false);
const activeFileAgenda = ref<AgendaItem | null>(null);
const fileSourceMode = ref<'url' | 'upload'>('url');
const formFile = ref({
  nama: '',
  url: ''
});

function openFileModal(item: AgendaItem) {
  activeFileAgenda.value = item;
  formFile.value = {
    nama: item.file_nama || `${item.judul.slice(0, 25)}.pdf`,
    url: item.file_url || ''
  };
  fileSourceMode.value = item.file_url?.startsWith('http') ? 'url' : 'upload';
  isFileModalOpen.value = true;
}

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  if (!target.files || target.files.length === 0) return;
  const file = target.files[0];
  formFile.value.nama = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    formFile.value.url = e.target?.result as string;
  };
  reader.readAsDataURL(file);
}

function clearFileAttachment() {
  formFile.value.url = '';
  formFile.value.nama = '';
}

function saveFileLink() {
  if (activeFileAgenda.value) {
    agendaStore.updateAgenda(activeFileAgenda.value.id, {
      file_url: formFile.value.url,
      file_nama: formFile.value.nama
    });
  }
  isFileModalOpen.value = false;
  activeFileAgenda.value = null;
}

// ============================================================================
// Modal Add / Edit Agenda
// ============================================================================
const isAgendaModalOpen = ref(false);
const isEditingAgenda = ref(false);
const editingAgendaId = ref<string | null>(null);

const formAgenda = ref({
  judul: '',
  tanggal: new Date().toISOString().split('T')[0],
  waktu: '08:30 - 10:00',
  kategori: 'Supervisi' as AgendaKategori,
  lokasi: 'Ruang Kelas Calistung',
  status: 'Akan Datang' as AgendaStatus,
  keterangan: ''
});

function openAddAgendaModal() {
  isEditingAgenda.value = false;
  editingAgendaId.value = null;
  formAgenda.value = {
    judul: '',
    tanggal: new Date().toISOString().split('T')[0],
    waktu: '08:30 - 10:00',
    kategori: 'Supervisi',
    lokasi: 'Ruang Kelas Calistung',
    status: 'Akan Datang',
    keterangan: ''
  };
  isAgendaModalOpen.value = true;
}

function openEditAgendaModal(item: AgendaItem) {
  isEditingAgenda.value = true;
  editingAgendaId.value = item.id;
  formAgenda.value = {
    judul: item.judul,
    tanggal: item.tanggal,
    waktu: item.waktu,
    kategori: item.kategori,
    lokasi: item.lokasi,
    status: item.status,
    keterangan: item.keterangan || ''
  };
  isAgendaModalOpen.value = true;
}

function submitAgendaForm() {
  if (!formAgenda.value.judul) return;

  if (isEditingAgenda.value && editingAgendaId.value) {
    agendaStore.updateAgenda(editingAgendaId.value, {
      judul: formAgenda.value.judul,
      tanggal: formAgenda.value.tanggal,
      waktu: formAgenda.value.waktu,
      kategori: formAgenda.value.kategori,
      lokasi: formAgenda.value.lokasi,
      status: formAgenda.value.status,
      keterangan: formAgenda.value.keterangan
    });
  } else {
    agendaStore.addAgenda({
      judul: formAgenda.value.judul,
      tanggal: formAgenda.value.tanggal,
      waktu: formAgenda.value.waktu,
      kategori: formAgenda.value.kategori,
      lokasi: formAgenda.value.lokasi,
      status: formAgenda.value.status,
      keterangan: formAgenda.value.keterangan
    });
  }

  isAgendaModalOpen.value = false;
}

// ============================================================================
// Modal Delete Agenda
// ============================================================================
const isDeleteAgendaModalOpen = ref(false);
const agendaToDelete = ref<AgendaItem | null>(null);

function promptDeleteAgenda(item: AgendaItem) {
  agendaToDelete.value = item;
  isDeleteAgendaModalOpen.value = true;
}

function executeDeleteAgenda() {
  if (agendaToDelete.value) {
    agendaStore.deleteAgenda(agendaToDelete.value.id);
  }
  isDeleteAgendaModalOpen.value = false;
  agendaToDelete.value = null;
}

// ============================================================================
// Audit Log Logic (Sub-view)
// ============================================================================
const activeAuditCategory = ref('all');
const searchAuditQuery = ref('');

const auditCategories = [
  { label: 'Semua', value: 'all' },
  { label: 'Keuangan', value: 'Keuangan' },
  { label: 'Telegram Bot', value: 'Telegram Bot' },
  { label: 'Kesiswaan', value: 'Kesiswaan' },
  { label: 'Supervisi', value: 'Supervisi' }
];

const allAuditLogs = computed(() => {
  const logs: any[] = [];

  financeStore.sppList.forEach(s => {
    const student = studentStore.students.find(st => st.id === s.siswa_id);
    const date = s.created_at ? new Date(s.created_at) : new Date();
    logs.push({
      id: 'spp-' + s.id,
      category: s.metode_input === 'telegram' ? 'Telegram Bot' : 'Keuangan',
      channel: s.metode_input === 'telegram' ? 'Telegram Bot' : 'Web Kasir',
      title: `Pencatatan SPP ${s.bulan} ${s.tahun}`,
      desc: `Pembayaran SPP atas nama ${student?.nama_lengkap || 'Siswa'} (${student?.kelas || '-'}). Status: ${s.status}`,
      amount: Number(s.nominal || 0),
      timestamp: date.getTime(),
      timeFormatted: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date),
      icon: s.metode_input === 'telegram' ? Send : CreditCard
    });
  });

  financeStore.terminList.forEach(t => {
    const pos = financeStore.posList.find(p => p.id === t.pos_id);
    const student = studentStore.students.find(st => st.id === pos?.siswa_id);
    const date = t.tanggal_bayar ? new Date(t.tanggal_bayar) : new Date();
    logs.push({
      id: 'term-' + t.id,
      category: 'Keuangan',
      channel: 'Web Kasir',
      title: `Cicilan Iuran Tahunan Termin ke-${t.termin_ke}`,
      desc: `Penerimaan cicilan DSP atas nama ${student?.nama_lengkap || 'Siswa'}.`,
      amount: Number(t.nominal || 0),
      timestamp: date.getTime(),
      timeFormatted: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date),
      icon: CreditCard
    });
  });

  studentStore.students.forEach(s => {
    logs.push({
      id: 'std-' + s.id,
      category: 'Kesiswaan',
      channel: 'Sistem Kesiswaan',
      title: `Data Siswa: ${s.nama_lengkap}`,
      desc: `Kelas ${s.kelas} • NIS: ${s.nis} • Wali: ${s.nama_wali || '-'}`,
      timestamp: Date.now() - 3600000 * 24 * 7,
      timeFormatted: '7 hari lalu',
      icon: Users
    });
  });

  journalStore.journals.forEach(j => {
    const date = j.tanggal ? new Date(j.tanggal) : new Date();
    logs.push({
      id: 'jrn-' + j.id,
      category: 'Supervisi',
      channel: 'Supervisi Kepala Sekolah',
      title: `Catatan Supervisi: ${j.kategori}`,
      desc: `Temuan: "${j.temuan_lapangan}" • Keputusan: "${j.keputusan_tindakan}"`,
      timestamp: date.getTime(),
      timeFormatted: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date),
      icon: BookOpen
    });
  });

  return logs.sort((a, b) => b.timestamp - a.timestamp);
});

const filteredAuditLogs = computed(() => {
  return allAuditLogs.value.filter(item => {
    const matchCat = activeAuditCategory.value === 'all' || item.category === activeAuditCategory.value;
    const q = searchAuditQuery.value.toLowerCase().trim();
    const matchQ = !q || item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
});

function getIconBoxClass(channel: string) {
  if (channel.includes('Telegram')) return 'bg-sky-50 text-sky-600 border-sky-200';
  if (channel.includes('Kasir') || channel.includes('Keuangan')) return 'bg-emerald-50 text-emerald-600 border-emerald-200';
  if (channel.includes('Supervisi')) return 'bg-indigo-50 text-indigo-600 border-indigo-200';
  return 'bg-slate-50 text-slate-700 border-slate-200';
}

function getChannelTagClass(channel: string) {
  if (channel.includes('Telegram')) return 'bg-sky-100 text-sky-800';
  if (channel.includes('Kasir') || channel.includes('Keuangan')) return 'bg-emerald-100 text-emerald-800';
  if (channel.includes('Supervisi')) return 'bg-indigo-100 text-indigo-800';
  return 'bg-slate-100 text-slate-700';
}
</script>
