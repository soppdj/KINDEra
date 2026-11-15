<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-bold tracking-tight text-slate-900">Data Siswa</h2>
      <p class="text-xs text-slate-500 mt-0.5">
        Manajemen data peserta didik, pemantauan riwayat iuran, kontak wali, serta observasi khusus Montessori
      </p>
    </div>

    <StudentList />
  </div>
</template>

<script setup lang="ts">
import StudentList from '@/components/students/StudentList.vue';
</script>
