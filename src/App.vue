<template>
  <div class="min-h-screen bg-slate-50 text-slate-800 flex">
    <!-- Desktop & Mobile Sidebar -->
    <!-- Mobile Drawer Overlay -->
    <div 
      v-if="isMobileSidebarOpen" 
      class="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
      @click="isMobileSidebarOpen = false"
    ></div>

    <div 
      class="fixed inset-y-0 left-0 z-40 lg:static lg:z-auto transition-transform duration-300"
      :class="isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <Sidebar 
        :is-mobile="isMobileSidebarOpen" 
        @close-sidebar="isMobileSidebarOpen = false" 
      />
    </div>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <Navbar 
        @toggle-sidebar="isMobileSidebarOpen = !isMobileSidebarOpen" 
        @open-palette="isPaletteOpen = true"
      />

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <router-view />
      </main>
    </div>

    <!-- Modals & Security Overlays -->
    <CommandPalette v-model="isPaletteOpen" />
    <PinLockModal />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import Navbar from '@/components/layout/Navbar.vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import CommandPalette from '@/components/layout/CommandPalette.vue';
import PinLockModal from '@/components/security/PinLockModal.vue';
import { usePinLock } from '@/composables/usePinLock';
import { useSettingsStore } from '@/stores/settingsStore';
import { useStudentStore } from '@/stores/studentStore';
import { useFinanceStore } from '@/stores/financeStore';
import { usePpdbStore } from '@/stores/ppdbStore';
import { useJournalStore } from '@/stores/journalStore';
import { useAgendaStore } from '@/stores/agendaStore';

const isMobileSidebarOpen = ref(false);
const isPaletteOpen = ref(false);

const { initActivityListeners, destroyActivityListeners } = usePinLock();
const settingsStore = useSettingsStore();
const studentStore = useStudentStore();
const financeStore = useFinanceStore();
const ppdbStore = usePpdbStore();
const journalStore = useJournalStore();
const agendaStore = useAgendaStore();

onMounted(async () => {
  initActivityListeners();

  // Load all initial data stores
  await Promise.all([
    settingsStore.loadSettings(),
    studentStore.loadStudents(),
    financeStore.loadFinanceData(),
    ppdbStore.loadPpdbData(),
    journalStore.loadJournals()
  ]);
  agendaStore.loadAgenda();
});

onUnmounted(() => {
  destroyActivityListeners();
});
</script>
