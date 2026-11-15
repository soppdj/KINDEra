<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-slate-900">Supervisi & Refleksi Harian</h2>
      <p class="text-xs text-slate-500 mt-0.5">
        Dokumentasi harian supervisi kelas Montessori, evaluasi sarpras, dan keputusan manajerial kepala sekolah
      </p>
    </div>

    <!-- 3 Block Reflection Form -->
    <JournalForm />

    <!-- Timeline of Historical Journals -->
    <JournalTimeline />
  </div>
</template>

<script setup lang="ts">
import JournalForm from '@/components/journal/JournalForm.vue';
import JournalTimeline from '@/components/journal/JournalTimeline.vue';
</script>
