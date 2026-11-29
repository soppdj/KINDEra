import { defineStore } from 'pinia';
import { ref } from 'vue';
import { supabase, isDemoMode, getTableName } from '@/lib/supabase';

export interface SchoolSettings {
  nama_sekolah: string;
  tagline: string;
  alamat: string;
  telepon: string;
  logo_url: string;
  nama_kepsek: string;
  foto_kepsek_url?: string;
  ttd_digital_url: string;
  telegram_chat_id: string;
  pin_hash: string;
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<SchoolSettings>({
    nama_sekolah: 'TK Khoirur Rooziqiin Montessori',
    tagline: 'Kendali Sekolah Tersistem',
    alamat: 'Kabupaten Bandung Barat, Jawa Barat',
    telepon: '0812-2345-6789',
    logo_url: '',
    nama_kepsek: 'Siti Asiyah, S.Pd',
    foto_kepsek_url: '',
    ttd_digital_url: '',
    telegram_chat_id: '987654321',
    pin_hash: '123456'
  });

  const isLoading = ref(false);

  // Load from localStorage or Supabase
  async function loadSettings() {
    const cached = localStorage.getItem('kindera_school_settings');
    if (cached) {
      try {
        settings.value = { ...settings.value, ...JSON.parse(cached) };
      } catch (e) {
        console.error(e);
      }
    }

    // Ensure PIN is synced to kindera_pin_code
    if (settings.value.pin_hash) {
      localStorage.setItem('kindera_pin_code', settings.value.pin_hash);
    }

    if (isDemoMode) return;

    isLoading.value = true;
    try {
      const { data, error } = await supabase
        .from(getTableName('settings_sekolah'))
        .select('*')
        .limit(1)
        .maybeSingle();

      if (data && !error) {
        settings.value = {
          nama_sekolah: data.nama_sekolah || settings.value.nama_sekolah,
          tagline: data.tagline || settings.value.tagline,
          alamat: data.alamat || settings.value.alamat,
          telepon: data.telepon || settings.value.telepon,
          logo_url: data.logo_url || settings.value.logo_url,
          nama_kepsek: data.nama_kepsek || settings.value.nama_kepsek,
          foto_kepsek_url: data.foto_kepsek_url || settings.value.foto_kepsek_url,
          ttd_digital_url: data.ttd_digital_url || settings.value.ttd_digital_url,
          telegram_chat_id: data.telegram_chat_id || settings.value.telegram_chat_id,
          pin_hash: data.pin_hash || settings.value.pin_hash
        };
        localStorage.setItem('kindera_school_settings', JSON.stringify(settings.value));
        localStorage.setItem('kindera_pin_code', settings.value.pin_hash);
      }
    } catch (err) {
      console.warn('Using local settings cache:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function updateSettings(newSettings: Partial<SchoolSettings>) {
    settings.value = { ...settings.value, ...newSettings };
    localStorage.setItem('kindera_school_settings', JSON.stringify(settings.value));
    
    if (settings.value.pin_hash) {
      localStorage.setItem('kindera_pin_code', settings.value.pin_hash);
    }

    if (!isDemoMode) {
      try {
        await supabase
          .from(getTableName('settings_sekolah'))
          .upsert({
            ...settings.value,
            updated_at: new Date().toISOString()
          });
      } catch (err) {
        console.error('Failed to sync settings to Supabase', err);
      }
    }
  }

  return {
    settings,
    isLoading,
    loadSettings,
    updateSettings
  };
});
