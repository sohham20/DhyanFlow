import { useEffect, useRef } from 'react'

// Pre-render soft radial star sprites once so drawing stars is a cheap GPU blit.
function createGlowSprite(size, innerColor, midColor, midStop = 0.32) {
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

// Pre-render a vertical aurora ray strip once per palette.
// Bottom stays soft emerald/teal and feathers organically upward to transparent.
function createCurtainStripSprite(bottomRgb, midRgb, topRgb) {
  const width = 24
  const height = 256
  const sprite = document.createElement('canvas')
  sprite.width = width
  sprite.height = height

  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  const vertical = ctx.createLinearGradient(0, height, 0, 0)
  vertical.addColorStop(0, `rgba(${bottomRgb}, 0)`)
  vertical.addColorStop(0.14, `rgba(${bottomRgb}, 0.85)`)
  vertical.addColorStop(0.36, `rgba(${midRgb}, 0.52)`)
  vertical.addColorStop(0.72, `rgba(${topRgb}, 0.16)`)
  vertical.addColorStop(1, `rgba(${topRgb}, 0)`)

  ctx.fillStyle = vertical
  ctx.fillRect(0, 0, width, height)

  // Soften left/right edges so adjacent ray slices blend seamlessly into silk curtains.
  ctx.globalCompositeOperation = 'destination-in'
  const horizontal = ctx.createLinearGradient(0, 0, width, 0)
  horizontal.addColorStop(0, 'rgba(0, 0, 0, 0)')
  horizontal.addColorStop(0.35, 'rgba(0, 0, 0, 0.9)')
  horizontal.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
  horizontal.addColorStop(0.65, 'rgba(0, 0, 0, 0.9)')
  horizontal.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = horizontal
  ctx.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'source-over'

  return sprite
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

// Approximate Tromsø snow horizon and right mountain slope (normalized 0..1)
// so stars and aurora bases sit naturally behind the Arctic landscape.
function getSkyMaxY(nx) {
  if (nx < 0.58) return 0.67
  const t = (nx - 0.58) / 0.42
  return 0.67 - t * 0.31
}

function createStar(width, height) {
  const nx = Math.random()
  const maxY = getSkyMaxY(nx)
  const ny = randomBetween(0.015, Math.max(0.12, maxY - 0.04))
  const tintRoll = Math.random()
  const tint = tintRoll < 0.16 ? 'warm' : tintRoll < 0.5 ? 'cool' : 'white'

  return {
    x: nx * width,
    y: ny * height,
    radius: randomBetween(1.3, 3.2),
    baseAlpha: randomBetween(0.16, 0.46),
    twinkleAmp: randomBetween(0.14, 0.34),
    twinkleSpeed: randomBetween(0.4, 1.05),
    phase: Math.random() * Math.PI * 2,
    tint,
  }
}

function createShootingStar(width, height) {
  // Favor the darker upper-left Arctic sky for natural visibility.
  const startNx = randomBetween(0.06, 0.48)
  const startNy = randomBetween(0.04, 0.22)
  const angle = randomBetween(0.28, 0.54)
  const speed = randomBetween(350, 500)

  return {
    x: startNx * width,
    y: startNy * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: randomBetween(68, 118),
    age: 0,
    life: randomBetween(0.85, 1.25),
  }
}

// Three overlapping translucent curtain ribbons echoing the photograph's
// emerald-green, subtle teal, and faint violet/purple aurora palette.
const AURORA_CURTAINS = [
  {
    name: 'emerald',
    palette: 'emerald',
    xStart: 0.2,
    xEnd: 0.94,
    baseY: 0.57,
    heightFactor: 0.46,
    sliceCount: 40,
    waveAmpY: 0.036,
    waveFreq: 5.2,
    flowSpeed: 0.14,
    shimmerSpeed: 0.32,
    phase: 0.4,
    baseAlpha: 0.16,
    pulseAmp: 0.07,
  },
  {
    name: 'teal',
    palette: 'teal',
    xStart: 0.08,
    xEnd: 0.82,
    baseY: 0.51,
    heightFactor: 0.4,
    sliceCount: 34,
    waveAmpY: 0.03,
    waveFreq: 4.3,
    flowSpeed: -0.11,
    shimmerSpeed: 0.24,
    phase: 2.1,
    baseAlpha: 0.12,
    pulseAmp: 0.055,
  },
  {
    name: 'violet',
    palette: 'violet',
    xStart: 0.25,
    xEnd: 0.76,
    baseY: 0.43,
    heightFactor: 0.36,
    sliceCount: 28,
    waveAmpY: 0.024,
    waveFreq: 3.6,
    flowSpeed: 0.085,
    shimmerSpeed: 0.2,
    phase: 4.3,
    baseAlpha: 0.085,
    pulseAmp: 0.04,
  },
]

/**
 * Peaceful HTML5 Canvas overlay for the Aurora Lights Tromsø scene:
 * slowly flowing translucent emerald, teal, and violet aurora curtains,
 * gentle twinkling stars, subtle horizon glow, and a rare shooting star.
 */
export function AuroraCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const curtainSprites = {
      emerald: createCurtainStripSprite('52, 232, 152', '34, 198, 168', '96, 128, 224'),
      teal: createCurtainStripSprite('45, 212, 191', '56, 189, 178', '132, 114, 214'),
      violet: createCurtainStripSprite('84, 212, 170', '142, 108, 228', '166, 98, 224'),
    }

    const starSprites = {
      white: createGlowSprite(
        24,
        'rgba(255, 255, 255, 1)',
        'rgba(220, 236, 255, 0.42)',
        0.3
      ),
      cool: createGlowSprite(
        24,
        'rgba(220, 244, 255, 1)',
        'rgba(155, 212, 255, 0.38)',
        0.3
      ),
      warm: createGlowSprite(
        24,
        'rgba(255, 248, 228, 1)',
        'rgba(255, 224, 176, 0.32)',
        0.3
      ),
    }

    const horizonGlowSprite = createGlowSprite(
      128,
      'rgba(48, 214, 156, 0.32)',
      'rgba(46, 168, 178, 0.12)',
      0.42
    )

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = window.innerWidth
    let height = window.innerHeight
    let stars = []
    let shootingStar = null
    let nextShootingStarDelay = randomBetween(8, 15)
    let rafId = null
    let lastTime = 0
    let elapsed = 0

    const getStarCount = () => {
      const reduced = motionQuery.matches
      const base = Math.min(50, Math.max(24, Math.round((width * height) / 26000)))
      return reduced ? Math.round(base * 0.65) : base
    }

    const populateStars = () => {
      const count = getStarCount()
      stars = Array.from({ length: count }, () => createStar(width, height))
    }

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      // Cap DPR at 2 to stay sharp on Retina displays without heavy fill-rate cost.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      populateStars()
      shootingStar = null
    }

    const update = (dt) => {
      const reduced = motionQuery.matches
      const motionScale = reduced ? 0.4 : 1
      elapsed += dt * motionScale

      if (shootingStar) {
        const starScale = reduced ? 0.75 : 1
        shootingStar.age += dt * starScale
        shootingStar.x += shootingStar.vx * dt * starScale
        shootingStar.y += shootingStar.vy * dt * starScale

        if (shootingStar.age >= shootingStar.life) {
          shootingStar = null
          nextShootingStarDelay = reduced
            ? randomBetween(20, 30)
            : randomBetween(10, 18)
        }
      } else {
        nextShootingStarDelay -= dt
        if (nextShootingStarDelay <= 0) {
          shootingStar = createShootingStar(width, height)
        }
      }
    }

    const drawCurtain = (curtain) => {
      const sprite = curtainSprites[curtain.palette]
      const span = curtain.xEnd - curtain.xStart
      const sliceWidth = (span * width) / curtain.sliceCount
      const drawWidth = Math.max(sliceWidth * 2.5, 42)
      const curtainPulse =
        0.5 + 0.5 * Math.sin(elapsed * curtain.shimmerSpeed + curtain.phase)

      for (let i = 0; i < curtain.sliceCount; i += 1) {
        const u = i / (curtain.sliceCount - 1)
        // Taper gracefully to invisible at both left and right edges.
        const edgeFade = Math.sin(u * Math.PI)
        const flow = u * curtain.waveFreq + elapsed * curtain.flowSpeed + curtain.phase
        const nx =
          curtain.xStart +
          u * span +
          Math.sin(flow * 0.7) * 0.018 +
          Math.cos(elapsed * 0.09 + u * 2.4) * 0.01

        // Keep curtain bases tucked naturally above the snowy mountain ridge.
        const ridgeLimit = getSkyMaxY(Math.min(1, Math.max(0, nx)))
        const waveY =
          Math.sin(flow) * curtain.waveAmpY +
          Math.sin(flow * 1.9 + 1.2) * (curtain.waveAmpY * 0.35)
        const bottomY = Math.min(ridgeLimit + 0.02, curtain.baseY + waveY) * height

        // Vary individual vertical ray height & brightness for silky pleated folds.
        const rayFactor =
          0.62 +
          0.38 * Math.sin(flow * 2.3 + elapsed * 0.25 + curtain.phase * 1.7)
        const rayHeight = height * curtain.heightFactor * (0.72 + rayFactor * 0.42)
        const alpha =
          (curtain.baseAlpha + curtainPulse * curtain.pulseAmp) *
          edgeFade *
          (0.45 + rayFactor * 0.55)

        if (alpha < 0.008) continue

        ctx.globalAlpha = Math.min(0.32, alpha)
        ctx.drawImage(
          sprite,
          nx * width - drawWidth / 2,
          bottomY - rayHeight,
          drawWidth,
          rayHeight
        )
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      // 1. Subtle twinkling stars across the darker Arctic sky
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        const wave = 0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.phase)
        const alpha = Math.min(0.86, s.baseAlpha + wave * s.twinkleAmp)
        const diameter = s.radius * 2

        ctx.globalAlpha = alpha
        ctx.drawImage(
          starSprites[s.tint],
          s.x - s.radius,
          s.y - s.radius,
          diameter,
          diameter
        )
      }
      ctx.globalAlpha = 1

      // 2. Flowing translucent aurora curtains blended gently like real sky light
      ctx.globalCompositeOperation = 'screen'

      // Soft breathing horizon glow behind the Tromsø ridge
      const glowPulse = 0.08 + (0.5 + 0.5 * Math.sin(elapsed * 0.18)) * 0.07
      ctx.globalAlpha = glowPulse
      ctx.drawImage(
        horizonGlowSprite,
        width * 0.12,
        height * 0.28,
        width * 0.78,
        height * 0.44
      )

      for (let i = 0; i < AURORA_CURTAINS.length; i += 1) {
        drawCurtain(AURORA_CURTAINS[i])
      }

      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      // 3. Rare, delicate shooting star in the upper sky
      if (shootingStar) {
        const progress = shootingStar.age / shootingStar.life
        const fade = Math.sin(Math.min(1, progress) * Math.PI)
        const speedMag = Math.hypot(shootingStar.vx, shootingStar.vy)
        const tailX =
          shootingStar.x - (shootingStar.vx / speedMag) * shootingStar.length
        const tailY =
          shootingStar.y - (shootingStar.vy / speedMag) * shootingStar.length

        const grad = ctx.createLinearGradient(
          tailX,
          tailY,
          shootingStar.x,
          shootingStar.y
        )
        grad.addColorStop(0, 'rgba(210, 240, 255, 0)')
        grad.addColorStop(0.75, `rgba(215, 242, 255, ${0.4 * fade})`)
        grad.addColorStop(1, `rgba(255, 255, 255, ${0.78 * fade})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(shootingStar.x, shootingStar.y)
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
      populateStars()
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
