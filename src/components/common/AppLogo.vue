<template>
  <div :class="containerClass" class="inline-flex items-center justify-center shrink-0">
    <svg 
      :class="svgClass" 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="kindera-emerald-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#10b981" />
          <stop offset="50%" stop-color="#059669" />
          <stop offset="100%" stop-color="#047857" />
        </linearGradient>
        <linearGradient id="kindera-gold-grad" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
        <filter id="shadow-drop" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#047857" flood-opacity="0.25" />
        </filter>
      </defs>

      <!-- Outer Squircle Base -->
      <rect 
        x="4" 
        y="4" 
        width="92" 
        height="92" 
        rx="26" 
        fill="url(#kindera-emerald-grad)" 
        filter="url(#shadow-drop)"
      />

      <!-- Subtle Geometric Montessori Guide Frame -->
      <rect 
        x="10" 
        y="10" 
        width="80" 
        height="80" 
        rx="20" 
        stroke="#ffffff" 
        stroke-opacity="0.18" 
        stroke-width="1.5" 
      />

      <!-- Montessori Sprout & Book Emblem -->
      <!-- Left Stem / Pillar (K vertical stem) -->
      <path 
        d="M32 26V74" 
        stroke="#ffffff" 
        stroke-width="7" 
        stroke-linecap="round" 
      />

      <!-- Upper Diagonal Branch / Growth Leaf -->
      <path 
        d="M32 50L62 28C65 26 69 28 69 32V38C69 41 66 45 61 48L46 58" 
        fill="#ffffff" 
        fill-opacity="0.15"
      />
      <path 
        d="M32 50L65 27" 
        stroke="#ffffff" 
        stroke-width="7" 
        stroke-linecap="round" 
      />

      <!-- Lower Foundation Support Branch -->
      <path 
        d="M44 41L68 73" 
        stroke="#ffffff" 
        stroke-width="7" 
        stroke-linecap="round" 
      />

      <!-- Fitrah Child Gold Star / Sprout Bud (Montessori Potential) -->
      <circle 
        cx="73" 
        cy="26" 
        r="7.5" 
        fill="url(#kindera-gold-grad)" 
        stroke="#ffffff" 
        stroke-width="2" 
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}>(), {
  size: 'md'
});

const containerClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'w-6 h-6';
    case 'sm': return 'w-8 h-8';
    case 'md': return 'w-10 h-10';
    case 'lg': return 'w-14 h-14';
    case 'xl': return 'w-20 h-20';
    default: return 'w-10 h-10';
  }
});

const svgClass = computed(() => 'w-full h-full object-contain');
</script>
