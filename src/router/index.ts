import { createRouter, createWebHistory } from 'vue-router';
import DashboardView from '@/views/DashboardView.vue';
import StudentsView from '@/views/StudentsView.vue';
import FinanceView from '@/views/FinanceView.vue';
import PpdbView from '@/views/PpdbView.vue';
import JournalView from '@/views/JournalView.vue';
import ReportsView from '@/views/ReportsView.vue';
import SettingsView from '@/views/SettingsView.vue';
import AgendaView from '@/views/AgendaView.vue';
import HistoryView from '@/views/HistoryView.vue';
import SuratOtomatisView from '@/views/SuratOtomatisView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView
    },
    {
      path: '/students',
      name: 'students',
      component: StudentsView
    },
    {
      path: '/finance',
      name: 'finance',
      component: FinanceView
    },
    {
      path: '/ppdb',
      name: 'ppdb',
      component: PpdbView
    },
    {
      path: '/supervisi',
      name: 'supervisi',
      component: JournalView,
      alias: '/journal'
    },
    {
      path: '/reports',
      name: 'reports',
      component: ReportsView
    },
    {
      path: '/agenda',
      name: 'agenda',
      component: AgendaView
    },
    {
      path: '/history',
      name: 'history',
      component: HistoryView
    },
    {
      path: '/surat-otomatis',
      name: 'surat-otomatis',
      component: SuratOtomatisView
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsView
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior() {
    return { top: 0 };
  }
});

export default router;
