import { useEffect, useRef } from 'react'

// Pre-renders one soft horizontal fog wisp once so drifting mist layers stay
// silky-smooth and cheap to composite with drawImage().
function createMistSprite() {
  const width = 256
  const height = 128
  const sprite = document.createElement('canvas')
  sprite.width = width
  sprite.height = height

  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  ctx.save()
  ctx.scale(2, 1)
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(205, 222, 232, 0.55)')
  gradient.addColorStop(0.55, 'rgba(182, 204, 218, 0.22)')
  gradient.addColorStop(1, 'rgba(165, 190, 206, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  ctx.restore()

  return sprite
}

// Explicit depth layers matching the SnowfallCanvas architecture.
const RAIN_LAYERS = [
  {
    name: 'far',
    weight: 0.45,
    lengthRange: [12, 20],
    lineWidth: 0.75,
    speedYRange: [420, 560],
    windFactor: 0.55,
    opacityRange: [0.16, 0.26],
  },
  {
    name: 'mid',
    weight: 0.35,
    lengthRange: [20, 32],
    lineWidth: 1.05,
    speedYRange: [620, 820],
    windFactor: 0.85,
    opacityRange: [0.26, 0.42],
  },
  {
    name: 'near',
    weight: 0.16,
    lengthRange: [30, 46],
    lineWidth: 1.35,
    speedYRange: [860, 1120],
    windFactor: 1.15,
    opacityRange: [0.38, 0.58],
  },
  {
    name: 'close',
    weight: 0.04,
    lengthRange: [46, 68],
    lineWidth: 1.75,
    speedYRange: [1150, 1380],
    windFactor: 1.4,
    opacityRange: [0.24, 0.38],
  },
]

function randomBetween([min, max]) {
  return min + Math.random() * (max - min)
}

function createDrop(layer, width, height, randomY = true) {
  const length = randomBetween(layer.lengthRange)
  return {
    x: Math.random() * (width + 180) - 90,
    y: randomY ? Math.random() * height : -length - Math.random() * height * 0.35,
    length,
    speedY: randomBetween(layer.speedYRange),
    opacity: randomBetween(layer.opacityRange),
  }
}

function buildDropLayers(width, height) {
  const totalCount = Math.min(240, Math.max(115, Math.round((width * height) / 6800)))
  return RAIN_LAYERS.map((layer) => {
    const count = Math.max(6, Math.round(totalCount * layer.weight))
    return {
      ...layer,
      drops: Array.from({ length: count }, () =>
        createDrop(layer, width, height, true)
      ),
    }
  })
}

function createMistWisp(width, height, index, total) {
  const wispWidth = Math.max(420, width * randomBetween([0.55, 0.85]))
  const wispHeight = Math.max(180, height * randomBetween([0.28, 0.44]))
  return {
    x: (width / total) * index - wispWidth * 0.2 + Math.random() * 140,
    y: height * randomBetween([0.34, 0.62]),
    width: wispWidth,
    height: wispHeight,
    speedX: randomBetween([8, 16]),
    opacity: randomBetween([0.07, 0.13]),
  }
}

function createDroplet(width, height, stagger = false) {
  // Prefer margins away from the centered timer text so droplets stay subtle.
  const placeLeft = Math.random() < 0.5
  const x = placeLeft
    ? randomBetween([width * 0.04, width * 0.32])
    : randomBetween([width * 0.68, width * 0.96])
  const startY = randomBetween([height * 0.06, height * 0.68])

  return {
    x,
    y: startY,
    startY,
    radius: randomBetween([1.8, 3.2]),
    speedY: randomBetween([26, 62]),
    opacity: 0,
    maxOpacity: randomBetween([0.22, 0.4]),
    age: stagger ? -randomBetween([0.5, 5.5]) : -randomBetween([1.0, 4.5]),
    holdDuration: randomBetween([0.5, 1.4]),
    runDuration: randomBetween([1.8, 3.4]),
  }
}

function createSplash(width, height) {
  return {
    x: Math.random() * width,
    y: randomBetween([height * 0.78, height * 0.98]),
    radius: 0.8,
    maxRadius: randomBetween([4.5, 9.5]),
    age: 0,
    life: randomBetween([0.26, 0.45]),
    alpha: randomBetween([0.16, 0.28]),
  }
}

/**
 * Full-screen HTML5 Canvas rainfall overlay featuring depth-layered rain streaks,
 * slight changing wind, natural intensity variation, drifting mist, subtle dripping
 * droplets, occasional lower splash ripples, visibility pause, and soft reduced motion.
 */
export function RainfallCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mistSprite = createMistSprite()
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = window.innerWidth
    let height = window.innerHeight
    let layers = []
    let mistWisps = []
    let droplets = []
    let splashes = []
    let rafId = null
    let lastTime = 0
    let elapsed = 0
    let splashAccumulator = 0

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      // Cap DPR at 2 to keep high-DPI screens sharp without excessive fill cost.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      layers = buildDropLayers(width, height)
      const mistCount = 4
      mistWisps = Array.from({ length: mistCount }, (_, i) =>
        createMistWisp(width, height, i, mistCount)
      )
      const dropletCount = width < 640 ? 5 : 9
      droplets = Array.from({ length: dropletCount }, () =>
        createDroplet(width, height, true)
      )
      splashes = []
    }

    const update = (dt, motionScale) => {
      const stepDt = dt * motionScale
      // Gentle changing wind slanting the rain slightly right.
      const windX =
        78 + Math.sin(elapsed * 0.21) * 26 + Math.cos(elapsed * 0.09) * 14
      // Smooth wave varying overall rain intensity naturally over time.
      const intensity =
        0.78 + Math.sin(elapsed * 0.25) * 0.14 + Math.cos(elapsed * 0.095) * 0.08

      // Drifting forest mist
      for (let i = 0; i < mistWisps.length; i += 1) {
        const wisp = mistWisps[i]
        wisp.x += wisp.speedX * stepDt
        if (wisp.x > width + wisp.width * 0.25) {
          wisp.x = -wisp.width * 0.9
        }
      }

      // Layered falling rain streaks
      for (let i = 0; i < layers.length; i += 1) {
        const layer = layers[i]
        const activeCount = Math.max(
          4,
          Math.round(layer.drops.length * Math.min(1, intensity))
        )
        const dxPerSec = windX * layer.windFactor

        for (let j = 0; j < layer.drops.length; j += 1) {
          const drop = layer.drops[j]
          // Keep inactive drops gently moving offscreen so waves transition seamlessly.
          drop.x += dxPerSec * stepDt
          drop.y += drop.speedY * (0.9 + intensity * 0.16) * stepDt

          if (drop.y > height + drop.length || drop.x > width + 140) {
            if (j < activeCount) {
              layer.drops[j] = createDrop(layer, width, height, false)
            } else {
              drop.y = -drop.length - Math.random() * 180
              drop.x = Math.random() * (width + 180) - 90
            }
          }
        }
      }

      // Occasional dripping water droplets near frame edges
      for (let i = 0; i < droplets.length; i += 1) {
        const d = droplets[i]
        d.age += stepDt
        if (d.age < 0) {
          d.opacity = 0
          continue
        }

        const totalLife = d.holdDuration + d.runDuration
        if (d.age < d.holdDuration) {
          d.opacity = (d.age / d.holdDuration) * d.maxOpacity
        } else if (d.age < totalLife) {
          const progress = (d.age - d.holdDuration) / d.runDuration
          // Subtle gravity acceleration with gentle fade toward the end.
          d.y += d.speedY * (0.65 + progress * 0.9) * stepDt
          d.opacity = d.maxOpacity * (1 - Math.pow(progress, 1.8))
        } else {
          droplets[i] = createDroplet(width, height, false)
        }
      }

      // Subtle splash ripples along the lower forest edge
      splashAccumulator += stepDt * (4 + intensity * 4)
      while (splashAccumulator >= 1 && splashes.length < 10) {
        splashAccumulator -= 1
        splashes.push(createSplash(width, height))
      }

      for (let i = splashes.length - 1; i >= 0; i -= 1) {
        const s = splashes[i]
        s.age += stepDt
        if (s.age >= s.life) {
          splashes.splice(i, 1)
        } else {
          const t = s.age / s.life
          s.radius = 0.8 + (s.maxRadius - 0.8) * t
        }
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      // 1. Subtle drifting background mist
      for (let i = 0; i < mistWisps.length; i += 1) {
        const wisp = mistWisps[i]
        ctx.globalAlpha = wisp.opacity
        ctx.drawImage(mistSprite, wisp.x, wisp.y, wisp.width, wisp.height)
      }
      ctx.globalAlpha = 1

      // 2. Depth-layered falling rain streaks
      const windX =
        78 + Math.sin(elapsed * 0.21) * 26 + Math.cos(elapsed * 0.09) * 14
      const intensity =
        0.78 + Math.sin(elapsed * 0.25) * 0.14 + Math.cos(elapsed * 0.095) * 0.08

      ctx.lineCap = 'round'
      for (let i = 0; i < layers.length; i += 1) {
        const layer = layers[i]
        const activeCount = Math.max(
          4,
          Math.round(layer.drops.length * Math.min(1, intensity))
        )
        const slope = (windX * layer.windFactor) / ((layer.speedYRange[0] + layer.speedYRange[1]) / 2)

        ctx.lineWidth = layer.lineWidth
        for (let j = 0; j < activeCount; j += 1) {
          const drop = layer.drops[j]
          const tailX = drop.x - drop.length * slope
          const tailY = drop.y - drop.length

          ctx.strokeStyle = `rgba(214, 232, 245, ${drop.opacity})`
          ctx.beginPath()
          ctx.moveTo(tailX, tailY)
          ctx.lineTo(drop.x, drop.y)
          ctx.stroke()
        }
      }

      // 3. Subtle dripping droplets & faint damp trails near screen margins
      for (let i = 0; i < droplets.length; i += 1) {
        const d = droplets[i]
        if (d.opacity <= 0.01) continue

        if (d.y > d.startY + 2) {
          ctx.strokeStyle = `rgba(220, 236, 248, ${d.opacity * 0.28})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(d.x, d.startY)
          ctx.lineTo(d.x, d.y)
          ctx.stroke()
        }

        ctx.fillStyle = `rgba(232, 244, 255, ${d.opacity})`
        ctx.beginPath()
        ctx.ellipse(d.x, d.y, d.radius * 0.72, d.radius * 1.15, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // 4. Occasional soft splash ripples near the bottom
      ctx.lineWidth = 0.85
      for (let i = 0; i < splashes.length; i += 1) {
        const s = splashes[i]
        const fade = 1 - s.age / s.life
        ctx.strokeStyle = `rgba(218, 236, 248, ${s.alpha * fade})`
        ctx.beginPath()
        ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.3, 0, Math.PI, Math.PI * 2)
        ctx.stroke()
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
      // Clamp delta time so returning from a hidden tab never causes jumps.
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      // Keep rain smoothly flowing even when OS reduced-motion is enabled, at a calmer pace.
      const motionScale = motionQuery.matches ? 0.55 : 1
      elapsed += dt * motionScale

      update(dt, motionScale)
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
