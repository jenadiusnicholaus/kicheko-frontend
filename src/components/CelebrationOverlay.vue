<template>
  <!-- Fireworks overlay: rockets launch from the bottom and burst in the
       sky. pointer-events-none so nothing underneath is blocked. -->
  <canvas ref="canvasEl" class="fixed inset-0 z-40 pointer-events-none" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const canvasEl = ref<HTMLCanvasElement | null>(null)

// Brand-forward festive palette.
const COLORS = ['#FEBF01', '#F59E0B', '#EF4444', '#22C55E', '#38BDF8', '#E879F9', '#FFFFFF']

interface Rocket {
  x: number
  y: number
  vy: number
  targetY: number
  color: string
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

const rand = (min: number, max: number) => Math.random() * (max - min) + min

let raf = 0
let cleanupResize: (() => void) | null = null

onMounted(() => {
  const canvas = canvasEl.value
  if (!canvas) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let rockets: Rocket[] = []
  let sparks: Spark[] = []
  let launchTimer = 0
  let last = performance.now()

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  window.addEventListener('resize', resize)
  cleanupResize = () => window.removeEventListener('resize', resize)

  const launch = () => {
    rockets.push({
      x: rand(canvas.width * 0.1, canvas.width * 0.9),
      y: canvas.height + 10,
      vy: -rand(canvas.height * 0.011, canvas.height * 0.016),
      targetY: rand(canvas.height * 0.15, canvas.height * 0.45),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    })
  }

  const explode = (r: Rocket) => {
    const count = Math.floor(rand(50, 90))
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08)
      const speed = rand(1.2, 4.6)
      const maxLife = rand(50, 95)
      sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        color: Math.random() < 0.85 ? r.color : '#FFFFFF',
        size: rand(1.5, 3),
      })
    }
  }

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 16.67, 3) // normalize to ~60fps steps
    last = now

    // trail fade
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.globalCompositeOperation = 'lighter'

    launchTimer -= dt
    if (launchTimer <= 0 && rockets.length < 4) {
      launch()
      launchTimer = rand(28, 70) // ~0.5–1.2s between launches
    }

    rockets = rockets.filter((r) => {
      r.y += r.vy * dt
      // rocket head + faint tail
      ctx.beginPath()
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
      ctx.fillStyle = r.color
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fillRect(r.x - 0.6, r.y + 4, 1.2, 10)
      if (r.y <= r.targetY) {
        explode(r)
        return false
      }
      return true
    })

    sparks = sparks.filter((s) => {
      s.life -= dt
      if (s.life <= 0) return false
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.vy += 0.045 * dt // gravity
      s.vx *= 0.985 // drag
      const alpha = Math.max(s.life / s.maxLife, 0)
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.size * alpha + 0.4, 0, Math.PI * 2)
      ctx.fillStyle = s.color
      ctx.fill()
      return true
    })
    ctx.globalAlpha = 1

    raf = requestAnimationFrame(tick)
  }

  raf = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  cleanupResize?.()
})
</script>
