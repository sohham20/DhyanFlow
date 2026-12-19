import { useEffect, useRef } from 'react'

// Pre-render soft glow sprites once so every draw call is a lightweight GPU blit
// instead of calling shadowBlur or allocating gradients on every frame.
function createGlowSprite(size, innerColor, midColor, midStop = 0.35) {
  const half = size / 2
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size

  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, innerColor)
  gradient.addColorStop(midStop, midColor)
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

// Approximate upper mountain-ridge skyline (normalized 0..1) for midnight.jpg
// so twinkling stars appear strictly in the night sky rather than on rocks.
function getSkyMaxY(nx) {
  if (nx < 0.14) return 0.14 + (0.14 - nx) * 0.45
  if (nx < 0.34) return 0.16 + (nx - 0.14) * 0.85
  if (nx < 0.58) return 0.33 + Math.sin(((nx - 0.34) / 0.24) * Math.PI) * 0.05
  if (nx < 0.8) return 0.32 - Math.sin(((nx - 0.58) / 0.22) * Math.PI) * 0.08
  return 0.24 + (nx - 0.8) * 0.55
}

function createStar(width, height) {
  const nx = Math.random()
  const maxY = getSkyMaxY(nx)
  const ny = randomBetween(0.015, Math.max(0.08, maxY - 0.02))
  const tintRoll = Math.random()
  const tint = tintRoll < 0.18 ? 'warm' : tintRoll < 0.48 ? 'cool' : 'white'

  return {
    x: nx * width,
    y: ny * height,
    radius: randomBetween(1.4, 3.6),
    baseAlpha: randomBetween(0.18, 0.52),
    twinkleAmp: randomBetween(0.16, 0.38),
    twinkleSpeed: randomBetween(0.45, 1.15),
    phase: Math.random() * Math.PI * 2,
    tint,
  }
}

function createFirefly(width, height) {
  // Prefer the dark pine treeline and shoreline edges, keeping the center timer serene.
  const sideRoll = Math.random()
  const nx =
    sideRoll < 0.46
      ? randomBetween(0.03, 0.37)
      : sideRoll < 0.92
        ? randomBetween(0.63, 0.97)
        : randomBetween(0.38, 0.62)
  const ny = randomBetween(0.48, 0.72)

  return {
    x: nx * width,
    y: ny * height,
    originX: nx * width,
    originY: ny * height,
    radius: randomBetween(4.5, 9.5),
    coreRadius: randomBetween(1.0, 1.8),
    driftAmpX: randomBetween(14, 34),
    driftAmpY: randomBetween(8, 20),
    driftSpeedX: randomBetween(0.12, 0.26),
    driftSpeedY: randomBetween(0.15, 0.32),
    driftPhaseX: Math.random() * Math.PI * 2,
    driftPhaseY: Math.random() * Math.PI * 2,
    glowSpeed: randomBetween(0.32, 0.68),
    glowPhase: Math.random() * Math.PI * 2,
    maxAlpha: randomBetween(0.42, 0.78),
  }
}

function createShimmer(width, height) {
  const ny = randomBetween(0.66, 0.96)
  // Slightly wider shimmers closer to the viewer in the lower water reflection.
  const depth = (ny - 0.66) / 0.3

  return {
    x: randomBetween(0.16, 0.84) * width,
    y: ny * height,
    halfWidth: randomBetween(14, 34) + depth * 22,
    speedX: randomBetween(3, 8) * (Math.random() < 0.5 ? -1 : 1),
    pulseSpeed: randomBetween(0.28, 0.62),
    phase: Math.random() * Math.PI * 2,
    maxAlpha: randomBetween(0.06, 0.14),
  }
}

function createShootingStar(width, height) {
  const startNx = randomBetween(0.08, 0.72)
  const startNy = randomBetween(0.04, 0.2)
  const angle = randomBetween(0.28, 0.52)
  const speed = randomBetween(360, 520)

  return {
    x: startNx * width,
    y: startNy * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: randomBetween(70, 125),
    age: 0,
    life: randomBetween(0.85, 1.3),
  }
}

/**
 * Peaceful HTML5 Canvas overlay for the Midnight alpine lake scene:
 * subtle star twinkling, rare shooting stars, drifting shoreline fireflies,
 * and delicate lake shimmer. Falling leaves are intentionally omitted because
 * the scene is a high-altitude evergreen lake.
 */
export function MidnightCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const starWhiteSprite = createGlowSprite(
      24,
      'rgba(255, 255, 255, 1)',
      'rgba(220, 232, 255, 0.45)',
      0.3
    )
    const starCoolSprite = createGlowSprite(
      24,
      'rgba(225, 240, 255, 1)',
      'rgba(170, 208, 255, 0.42)',
      0.3
    )
    const starWarmSprite = createGlowSprite(
      24,
      'rgba(255, 246, 224, 1)',
      'rgba(255, 225, 175, 0.36)',
      0.3
    )
    const fireflySprite = createGlowSprite(
      48,
      'rgba(255, 242, 185, 0.95)',
      'rgba(245, 200, 95, 0.32)',
      0.28
    )

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = window.innerWidth
    let height = window.innerHeight
    let stars = []
    let fireflies = []
    let shimmers = []
    let shootingStar = null
    let nextShootingStarDelay = randomBetween(5.5, 10.5)
    let rafId = null
    let lastTime = 0
    let elapsed = 0

    const getCounts = () => {
      const reduced = motionQuery.matches
      const starBase = Math.min(58, Math.max(28, Math.round((width * height) / 24000)))
      return {
        stars: reduced ? Math.round(starBase * 0.65) : starBase,
        fireflies: reduced ? 5 : width < 640 ? 7 : 11,
        shimmers: reduced ? 9 : width < 640 ? 11 : 18,
      }
    }

    const populateScene = () => {
      const counts = getCounts()
      stars = Array.from({ length: counts.stars }, () => createStar(width, height))
      fireflies = Array.from({ length: counts.fireflies }, () =>
        createFirefly(width, height)
      )
      shimmers = Array.from({ length: counts.shimmers }, () =>
        createShimmer(width, height)
      )
    }

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      // Cap DPR at 2 to stay sharp on Retina displays without high fill-rate cost.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      populateScene()
      shootingStar = null
    }

    const update = (dt) => {
      const reduced = motionQuery.matches
      const motionScale = reduced ? 0.45 : 1
      const stepDt = dt * motionScale
      elapsed += stepDt

      // Gentle drifting fireflies along the treeline
      for (let i = 0; i < fireflies.length; i += 1) {
        const f = fireflies[i]
        f.x =
          f.originX +
          Math.sin(elapsed * f.driftSpeedX + f.driftPhaseX) * f.driftAmpX
        f.y =
          f.originY +
          Math.cos(elapsed * f.driftSpeedY + f.driftPhaseY) * f.driftAmpY
      }

      // Very slow drifting lake shimmer ribbons
      for (let i = 0; i < shimmers.length; i += 1) {
        const s = shimmers[i]
        s.x += s.speedX * stepDt
        if (s.x > width * 0.92 + s.halfWidth) {
          s.x = width * 0.08 - s.halfWidth
        } else if (s.x < width * 0.08 - s.halfWidth) {
          s.x = width * 0.92 + s.halfWidth
        }
      }

      // Occasional subtle shooting stars
      if (shootingStar) {
        shootingStar.age += dt * (reduced ? 0.75 : 1)
        shootingStar.x += shootingStar.vx * dt * (reduced ? 0.75 : 1)
        shootingStar.y += shootingStar.vy * dt * (reduced ? 0.75 : 1)

        if (shootingStar.age >= shootingStar.life) {
          shootingStar = null
          nextShootingStarDelay = reduced
            ? randomBetween(18, 28)
            : randomBetween(8, 16)
        }
      } else {
        nextShootingStarDelay -= dt
        if (nextShootingStarDelay <= 0) {
          shootingStar = createShootingStar(width, height)
        }
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      // 1. Subtle twinkling stars in the upper night sky
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        const wave = 0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.phase)
        const alpha = Math.min(0.9, s.baseAlpha + wave * s.twinkleAmp)
        const sprite =
          s.tint === 'warm'
            ? starWarmSprite
            : s.tint === 'cool'
              ? starCoolSprite
              : starWhiteSprite
        const diameter = s.radius * 2

        ctx.globalAlpha = alpha
        ctx.drawImage(sprite, s.x - s.radius, s.y - s.radius, diameter, diameter)
      }
      ctx.globalAlpha = 1

      // 2. Rare, delicate shooting star
      if (shootingStar) {
        const progress = shootingStar.age / shootingStar.life
        const fade = Math.sin(Math.min(1, progress) * Math.PI)
        const speedMag = Math.hypot(shootingStar.vx, shootingStar.vy)
        const tailX = shootingStar.x - (shootingStar.vx / speedMag) * shootingStar.length
        const tailY = shootingStar.y - (shootingStar.vy / speedMag) * shootingStar.length

        const grad = ctx.createLinearGradient(
          tailX,
          tailY,
          shootingStar.x,
          shootingStar.y
        )
        grad.addColorStop(0, 'rgba(215, 232, 255, 0)')
        grad.addColorStop(0.75, `rgba(225, 238, 255, ${0.42 * fade})`)
        grad.addColorStop(1, `rgba(255, 255, 255, ${0.78 * fade})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.25
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(shootingStar.x, shootingStar.y)
        ctx.stroke()
      }

      // 3. Very subtle lake shimmer catching starlight
      ctx.lineCap = 'round'
      ctx.lineWidth = 1.15
      for (let i = 0; i < shimmers.length; i += 1) {
        const sh = shimmers[i]
        const wave = 0.5 + 0.5 * Math.sin(elapsed * sh.pulseSpeed + sh.phase)
        const alpha = sh.maxAlpha * (0.2 + wave * 0.8)

        ctx.strokeStyle = `rgba(195, 218, 240, ${alpha})`
        ctx.beginPath()
        ctx.moveTo(sh.x - sh.halfWidth, sh.y)
        ctx.lineTo(sh.x + sh.halfWidth, sh.y)
        ctx.stroke()
      }

      // 4. Slow drifting fireflies near the pine forest and shoreline
      for (let i = 0; i < fireflies.length; i += 1) {
        const f = fireflies[i]
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * f.glowSpeed + f.glowPhase)
        // Smooth organic blink curve so fireflies softly breathe in and out.
        const alpha = f.maxAlpha * Math.pow(pulse, 1.8)
        if (alpha < 0.02) continue

        const diameter = f.radius * 2
        ctx.globalAlpha = alpha
        ctx.drawImage(fireflySprite, f.x - f.radius, f.y - f.radius, diameter, diameter)

        ctx.globalAlpha = Math.min(1, alpha * 1.15)
        ctx.fillStyle = 'rgba(255, 248, 212, 1)'
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.coreRadius, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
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
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      update(dt)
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

    const handleMotionChange = () => {
      populateScene()
      drawFrame()
    }

    resizeCanvas()
    drawFrame()
    startLoop()

    window.addEventListener('resize', resizeCanvas)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    motionQuery.addEventListener('change', handleMotionChange)

    return () => {
      stopLoop()
      window.removeEventListener('resize', resizeCanvas)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      motionQuery.removeEventListener('change', handleMotionChange)
      ctx.clearRect(0, 0, width, height)
      canvas.width = 0
      canvas.height = 0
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
