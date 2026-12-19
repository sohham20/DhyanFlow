import { useEffect, useRef } from 'react'

// Builds soft radial snowflake sprites once so every particle draw is a fast
// GPU blit instead of calling expensive shadowBlur or allocating gradients per frame.
function createSnowflakeSprite(size, coreStop, midAlpha) {
  const half = size / 2
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size

  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(coreStop, `rgba(240, 248, 255, ${midAlpha})`)
  gradient.addColorStop(1, 'rgba(220, 236, 255, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}

// Explicit depth layers for richer visibility and cinematic parallax.
const DEPTH_LAYERS = [
  {
    name: 'far',
    weight: 0.42,
    radiusRange: [1.1, 2.0],
    speedYRange: [18, 32],
    driftRange: [-6, 10],
    swayAmpRange: [6, 14],
    swaySpeedRange: [0.35, 0.7],
    opacityRange: [0.32, 0.52],
    windFactor: 0.45,
    blurred: false,
  },
  {
    name: 'mid',
    weight: 0.34,
    radiusRange: [2.2, 3.6],
    speedYRange: [34, 54],
    driftRange: [-4, 14],
    swayAmpRange: [12, 24],
    swaySpeedRange: [0.5, 0.95],
    opacityRange: [0.52, 0.76],
    windFactor: 0.85,
    blurred: false,
  },
  {
    name: 'near',
    weight: 0.18,
    radiusRange: [3.8, 5.6],
    speedYRange: [54, 78],
    driftRange: [0, 20],
    swayAmpRange: [18, 32],
    swaySpeedRange: [0.6, 1.15],
    opacityRange: [0.68, 0.9],
    windFactor: 1.25,
    blurred: false,
  },
  {
    name: 'foreground',
    weight: 0.06,
    radiusRange: [9, 15],
    speedYRange: [72, 102],
    driftRange: [6, 28],
    swayAmpRange: [22, 38],
    swaySpeedRange: [0.45, 0.85],
    opacityRange: [0.22, 0.38],
    windFactor: 1.6,
    blurred: true,
  },
]

function randomBetween([min, max]) {
  return min + Math.random() * (max - min)
}

function pickLayer() {
  const roll = Math.random()
  let cumulative = 0
  for (let i = 0; i < DEPTH_LAYERS.length; i += 1) {
    cumulative += DEPTH_LAYERS[i].weight
    if (roll <= cumulative) return DEPTH_LAYERS[i]
  }
  return DEPTH_LAYERS[0]
}

function createFlake(width, height, randomY = true, forcedLayer = null) {
  const layer = forcedLayer || pickLayer()
  const radius = randomBetween(layer.radiusRange)

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -radius * 2.5 - Math.random() * 40,
    radius,
    speedY: randomBetween(layer.speedYRange),
    driftX: randomBetween(layer.driftRange),
    swayAmp: randomBetween(layer.swayAmpRange),
    swaySpeed: randomBetween(layer.swaySpeedRange),
    swayPhase: Math.random() * Math.PI * 2,
    opacity: randomBetween(layer.opacityRange),
    windFactor: layer.windFactor,
    blurred: layer.blurred,
  }
}

function getTargetFlakeCount(width, height) {
  // Rich full-screen coverage while keeping CPU usage gentle on laptops.
  const count = Math.round((width * height) / 9500)
  return Math.min(185, Math.max(85, count))
}

function buildFlakeField(targetCount, width, height) {
  const flakes = []
  const foregroundLayer = DEPTH_LAYERS[DEPTH_LAYERS.length - 1]
  // Guarantee a subtle handful of larger blurred foreground flakes on every screen size.
  const minForeground = Math.min(10, Math.max(5, Math.round(targetCount * 0.06)))

  for (let i = 0; i < minForeground; i += 1) {
    flakes.push(createFlake(width, height, true, foregroundLayer))
  }

  while (flakes.length < targetCount) {
    flakes.push(createFlake(width, height, true))
  }

  return flakes
}

/**
 * Full-screen HTML5 Canvas snowfall overlay with four depth layers, softly blurred
 * foreground flakes, gentle organic wind, tab-visibility pause, and reduced-motion support.
 */
export function SnowfallCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Crisp sprite for far/mid/near flakes; wide feathered sprite for blurred foreground flakes.
    const crispSprite = createSnowflakeSprite(32, 0.52, 0.88)
    const blurredSprite = createSnowflakeSprite(64, 0.25, 0.45)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = window.innerWidth
    let height = window.innerHeight
    let flakes = []
    let rafId = null
    let lastTime = 0
    let elapsed = 0

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      // Cap DPR at 2 to keep Retina displays crisp without excessive fill cost.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const targetCount = getTargetFlakeCount(width, height)
      if (flakes.length === 0) {
        flakes = buildFlakeField(targetCount, width, height)
      } else if (flakes.length < targetCount) {
        const extra = targetCount - flakes.length
        for (let i = 0; i < extra; i += 1) {
          flakes.push(createFlake(width, height, true))
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]
        const diameter = flake.radius * 2
        const sprite = flake.blurred ? blurredSprite : crispSprite

        ctx.globalAlpha = flake.opacity
        ctx.drawImage(
          sprite,
          flake.x - flake.radius,
          flake.y - flake.radius,
          diameter,
          diameter
        )
      }

      ctx.globalAlpha = 1
    }

    const updateFlakes = (dt, motionScale) => {
      // Gentle changing breeze layered from two slow waves for natural drift.
      const wind =
        10 + Math.sin(elapsed * 0.18) * 16 + Math.cos(elapsed * 0.075) * 9
      const stepDt = dt * motionScale

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]
        const sway =
          Math.sin(elapsed * flake.swaySpeed + flake.swayPhase) * flake.swayAmp

        flake.x += (flake.driftX + wind * flake.windFactor + sway * 0.42) * stepDt
        flake.y += flake.speedY * stepDt

        // Recycle seamlessly at screen edges while keeping foreground flakes balanced.
        if (flake.y > height + flake.radius * 2.5) {
          const sameLayer = flake.blurred
            ? DEPTH_LAYERS[DEPTH_LAYERS.length - 1]
            : null
          flakes[i] = createFlake(width, height, false, sameLayer)
        } else if (flake.x > width + flake.radius * 2.5) {
          flake.x = -flake.radius * 2
        } else if (flake.x < -flake.radius * 2.5) {
          flake.x = width + flake.radius * 2
        }
      }
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const tick = (now) => {
      if (document.hidden) {
        rafId = null
        return
      }

      if (lastTime === 0) lastTime = now
      // Clamp delta time so returning from a hidden tab never teleports flakes.
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      // When OS animations are disabled (prefers-reduced-motion: reduce), keep
      // the snowfall gently moving at a calmer pace instead of freezing it.
      const motionScale = motionQuery.matches ? 0.6 : 1
      elapsed += dt * motionScale

      updateFlakes(dt, motionScale)
      drawFrame()

      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      stopLoop()
      if (document.hidden) return
      lastTime = 0
      rafId = window.requestAnimationFrame(tick)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    resizeCanvas()
    drawFrame()
    startLoop()

    window.addEventListener('resize', resizeCanvas)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stopLoop()
      window.removeEventListener('resize', resizeCanvas)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
