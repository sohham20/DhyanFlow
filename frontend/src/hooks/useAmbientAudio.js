import { useCallback, useEffect, useRef, useState } from 'react'

export const DEFAULT_AUDIO_VOLUME = 0.25
const DEFAULT_OVERLAY_MIX = 0.35

/**
 * Manages a looping ambient audio track (plus an optional subtle overlay layer,
 * such as night crickets under Midnight wind) independently from the Pomodoro timer.
 * Audio never autoplays — it starts only when the user explicitly presses Play.
 */
export function useAmbientAudio(
  audioSrc,
  initialVolume = DEFAULT_AUDIO_VOLUME,
  options = {}
) {
  const {
    overlaySrc = null,
    overlayMix = DEFAULT_OVERLAY_MIX,
    initialOverlayEnabled = true,
  } = options

  const audioRef = useRef(null)
  const overlayRef = useRef(null)

  const [volume, setVolumeState] = useState(() =>
    Math.min(1, Math.max(0, initialVolume))
  )
  const [isOverlayEnabled, setIsOverlayEnabled] = useState(
    Boolean(initialOverlayEnabled)
  )

  const volumeRef = useRef(volume)
  const overlayEnabledRef = useRef(isOverlayEnabled)
  const overlayMixRef = useRef(overlayMix)

  // Key playback state by audioSrc so switching tracks resets playing/error
  // cleanly without calling setState synchronously inside useEffect.
  const [playback, setPlayback] = useState({
    src: audioSrc,
    isPlaying: false,
    error: null,
  })

  const hasAudio = Boolean(audioSrc)
  const hasOverlay = Boolean(audioSrc && overlaySrc)
  const isCurrentTrack = playback.src === audioSrc
  const isPlaying = hasAudio && isCurrentTrack && playback.isPlaying
  const error = hasAudio && isCurrentTrack ? playback.error : null

  // Manage the primary HTMLAudioElement lifecycle when the selected source changes.
  useEffect(() => {
    if (!audioSrc) return undefined

    const audio = new Audio(audioSrc)
    audio.loop = true
    audio.preload = 'metadata'
    audio.volume = volumeRef.current
    audio.muted = volumeRef.current === 0

    const handleError = () => {
      setPlayback({ src: audioSrc, isPlaying: false, error: 'Audio unavailable' })
    }

    const handlePause = () => {
      setPlayback((prev) =>
        prev.src === audioSrc ? { ...prev, isPlaying: false } : prev
      )
    }

    const handlePlay = () => {
      setPlayback({ src: audioSrc, isPlaying: true, error: null })
    }

    audio.addEventListener('error', handleError)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('play', handlePlay)

    audioRef.current = audio

    return () => {
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('play', handlePlay)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [audioSrc])

  // Manage the optional subtle overlay audio element (e.g., crickets in Midnight).
  useEffect(() => {
    if (!audioSrc || !overlaySrc) return undefined

    const overlay = new Audio(overlaySrc)
    overlay.loop = true
    overlay.preload = 'metadata'
    overlay.volume = Math.min(1, Math.max(0, volumeRef.current * overlayMixRef.current))
    overlay.muted = volumeRef.current === 0 || !overlayEnabledRef.current

    overlayRef.current = overlay

    return () => {
      overlay.pause()
      overlay.src = ''
      overlayRef.current = null
    }
  }, [audioSrc, overlaySrc])

  // Keep primary and overlay volume/mute state synchronized with slider and toggle.
  useEffect(() => {
    volumeRef.current = volume
    overlayEnabledRef.current = isOverlayEnabled
    overlayMixRef.current = overlayMix

    if (audioRef.current) {
      audioRef.current.volume = volume
      audioRef.current.muted = volume === 0
    }

    if (overlayRef.current) {
      overlayRef.current.volume = Math.min(1, Math.max(0, volume * overlayMix))
      overlayRef.current.muted = volume === 0 || !isOverlayEnabled
    }
  }, [isOverlayEnabled, overlayMix, volume])

  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || !audioSrc) return

    setPlayback({ src: audioSrc, isPlaying: false, error: null })

    audio.loop = true
    audio.volume = volumeRef.current
    audio.muted = volumeRef.current === 0

    try {
      await audio.play()
      setPlayback({ src: audioSrc, isPlaying: true, error: null })

      const overlay = overlayRef.current
      if (overlay && overlayEnabledRef.current) {
        overlay.loop = true
        overlay.volume = Math.min(
          1,
          Math.max(0, volumeRef.current * overlayMixRef.current)
        )
        overlay.muted = volumeRef.current === 0
        // If the optional overlay fails, keep the primary ambient track playing.
        overlay.play().catch(() => {})
      }
    } catch (err) {
      const message =
        err?.name === 'NotAllowedError'
          ? 'Click Play to enable audio'
          : 'Audio unavailable'
      setPlayback({
        src: audioSrc,
        isPlaying: false,
        error: message,
      })
    }
  }, [audioSrc])

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    if (overlayRef.current) {
      overlayRef.current.pause()
    }
    setPlayback((prev) =>
      prev.src === audioSrc ? { ...prev, isPlaying: false } : prev
    )
  }, [audioSrc])

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    if (overlayRef.current) {
      overlayRef.current.pause()
      overlayRef.current.currentTime = 0
    }
    setPlayback({ src: null, isPlaying: false, error: null })
  }, [])

  const toggle = useCallback(() => {
    if (!hasAudio) return
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }, [hasAudio, isPlaying, pause, play])

  const setOverlayEnabled = useCallback(
    (nextValue) => {
      const next = Boolean(nextValue)
      overlayEnabledRef.current = next
      setIsOverlayEnabled(next)

      const overlay = overlayRef.current
      if (overlay) {
        overlay.muted = volumeRef.current === 0 || !next
        overlay.volume = Math.min(
          1,
          Math.max(0, volumeRef.current * overlayMixRef.current)
        )
        if (next && isPlaying) {
          overlay.play().catch(() => {})
        } else if (!next) {
          overlay.pause()
        }
      }
    },
    [isPlaying]
  )

  const toggleOverlay = useCallback(() => {
    setOverlayEnabled(!overlayEnabledRef.current)
  }, [setOverlayEnabled])

  const setVolume = useCallback((nextVolume) => {
    const numeric = Number(nextVolume)
    if (Number.isNaN(numeric)) return
    setVolumeState(Math.min(1, Math.max(0, numeric)))
  }, [])

  return {
    hasAudio,
    hasOverlay,
    isPlaying,
    isOverlayEnabled,
    volume,
    error,
    play,
    toggle,
    toggleOverlay,
    setOverlayEnabled,
    setVolume,
    pause,
    stop,
  }
}
