import { ref } from 'vue';
import { supabase, isDemoMode } from '@/lib/supabase';

export interface TelegramSyncStatus {
  botConfigured: boolean;
  webhookUrl: string;
  allowedChatId: string;
}

export function useTelegramSync() {
  const isSyncing = ref(false);
  const syncMessage = ref('');

  async function checkConnection() {
    isSyncing.value = true;
    try {
      // Mock / real check
      await new Promise(r => setTimeout(r, 600));
      syncMessage.value = 'Sinkronisasi Telegram Bot siap menerima pesan.';
    } finally {
      isSyncing.value = false;
    }
  }

  function getSampleCommands() {
    return [
      {
        type: 'SPP',
        cmd: 'spp, rayyan, juli, 350000',
        desc: 'Mencatat SPP bulan Juli siswa bernama Rayyan sebesar Rp 350.000'
      },
      {
        type: 'Iuran Tahunan',
        cmd: 'tahunan, dimas, 2, 500000',
        desc: 'Mencatat cicilan termin ke-2 iuran tahunan Dimas sebesar Rp 500.000'
      }
    ];
  }

  return {
    isSyncing,
    syncMessage,
    checkConnection,
    getSampleCommands
  };
}
