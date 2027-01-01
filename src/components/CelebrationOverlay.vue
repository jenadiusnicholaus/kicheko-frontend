<template>
  <!-- Festive overlay: celebration glyphs + bubbles drifting from top to
       bottom. pointer-events-none so nothing underneath is blocked. -->
  <div class="fixed inset-0 z-40 overflow-hidden pointer-events-none" aria-hidden="true">
    <span
      v-for="p in particles"
      :key="p.id"
      class="celeb-fall"
      :style="{ left: p.left + '%', animationDuration: p.duration + 's', animationDelay: p.delay + 's' }"
    >
      <span class="celeb-sway" :style="{ animationDuration: p.sway + 's' }">
        <span v-if="p.char" :style="{ fontSize: p.size + 'px' }" class="celeb-glyph">{{ p.char }}</span>
        <span
          v-else
          class="celeb-bubble block rounded-full border-2 border-amber-400/60 bg-amber-200/30"
          :style="{ width: p.size + 'px', height: p.size + 'px' }"
        ></span>
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useComedianApplicationsStore } from '../stores/comedian-applications'

const applicationsStore = useComedianApplicationsStore()

const rand = (min: number, max: number) => Math.random() * (max - min) + min

const particles = computed(() => {
  const emoji = applicationsStore.celebration.emoji || '🎉'
  const glyphs = [emoji, '🎊', '✨', '🎈', emoji]
  return Array.from({ length: 36 }, (_, i) => {
    const isBubble = i % 3 === 0
    return {
      id: i,
      left: rand(0, 100),
      char: isBubble ? '' : glyphs[Math.floor(Math.random() * glyphs.length)],
      size: isBubble ? rand(8, 22) : rand(14, 26),
      duration: rand(9, 18),
      delay: rand(0, 14),
      sway: rand(2.2, 4.2),
    }
  })
})
</script>

<style scoped>
.celeb-fall {
  position: fixed;
  top: -12vh;
  animation-name: celeb-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  opacity: 0.75;
}

@keyframes celeb-fall {
  to {
    transform: translateY(125vh);
  }
}

.celeb-sway {
  display: inline-block;
  animation-name: celeb-sway;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}

@keyframes celeb-sway {
  from {
    transform: translateX(-16px) rotate(-14deg);
  }
  to {
    transform: translateX(16px) rotate(14deg);
  }
}

.celeb-glyph {
  display: inline-block;
  line-height: 1;
}

@media (prefers-reduced-motion: reduce) {
  .celeb-fall {
    display: none;
  }
}
</style>
