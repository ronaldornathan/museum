import { computed, ref } from 'vue'

export type ArtworkTheme =
  | 'Portrait'
  | 'Impressionnisme'
  | 'Baroque'
  | 'Expressionnisme'
  | 'Surréalisme'
  | 'Paysage'
  | 'Moderne'

interface ThemeScore {
  label: string
  composer: string
  tempoMs: number
  voice: OscillatorType
  chords: number[][]
}

const THEME_SCORES: Record<ArtworkTheme, ThemeScore> = {
  Portrait: {
    label: 'Nocturne en Fa majeur',
    composer: 'Inspiration Chopin',
    tempoMs: 2800,
    voice: 'sine',
    chords: [
      [174.61, 220.0, 261.63, 329.63, 440.0],
      [146.83, 174.61, 220.0, 293.66, 349.23],
      [233.08, 293.66, 349.23, 440.0, 523.25],
      [196.0, 246.94, 293.66, 349.23, 440.0],
    ],
  },
  Impressionnisme: {
    label: 'Clair de lune aquatique',
    composer: 'Inspiration Debussy',
    tempoMs: 3100,
    voice: 'triangle',
    chords: [
      [261.63, 329.63, 392.0, 493.88, 587.33],
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [174.61, 220.0, 261.63, 329.63, 440.0],
      [196.0, 246.94, 293.66, 392.0, 493.88],
    ],
  },
  Baroque: {
    label: 'Prélude en Ré mineur',
    composer: 'Inspiration Bach',
    tempoMs: 2400,
    voice: 'triangle',
    chords: [
      [146.83, 220.0, 261.63, 349.23, 440.0],
      [196.0, 233.08, 293.66, 392.0, 466.16],
      [164.81, 220.0, 261.63, 329.63, 440.0],
      [130.81, 196.0, 246.94, 329.63, 392.0],
    ],
  },
  Expressionnisme: {
    label: 'Élégie en Do mineur',
    composer: 'Inspiration Rachmaninov',
    tempoMs: 3000,
    voice: 'triangle',
    chords: [
      [130.81, 155.56, 196.0, 233.08, 311.13],
      [174.61, 207.65, 261.63, 311.13, 392.0],
      [155.56, 196.0, 233.08, 293.66, 392.0],
      [196.0, 233.08, 293.66, 349.23, 466.16],
    ],
  },
  Surréalisme: {
    label: 'Gymnopédie rêveuse',
    composer: 'Inspiration Satie',
    tempoMs: 3200,
    voice: 'sine',
    chords: [
      [196.0, 246.94, 293.66, 369.99, 493.88],
      [146.83, 185.0, 220.0, 277.18, 369.99],
      [164.81, 207.65, 246.94, 329.63, 415.3],
      [130.81, 164.81, 196.0, 246.94, 329.63],
    ],
  },
  Paysage: {
    label: 'Pastorale du matin',
    composer: 'Inspiration Vivaldi',
    tempoMs: 2600,
    voice: 'triangle',
    chords: [
      [196.0, 246.94, 293.66, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0, 523.25],
      [164.81, 196.0, 246.94, 329.63, 392.0],
      [146.83, 185.0, 220.0, 293.66, 369.99],
    ],
  },
  Moderne: {
    label: 'Résonance minimaliste',
    composer: 'Inspiration Glass',
    tempoMs: 2500,
    voice: 'sine',
    chords: [
      [220.0, 261.63, 329.63, 440.0, 523.25],
      [174.61, 220.0, 261.63, 349.23, 440.0],
      [196.0, 246.94, 293.66, 392.0, 493.88],
      [164.81, 196.0, 246.94, 329.63, 392.0],
    ],
  },
}

const isEnabled = ref(false)
const isPromptDismissed = ref(false)
const currentTheme = ref<ArtworkTheme>('Impressionnisme')

let ctx: AudioContext | null = null
let masterGain: GainNode | null = null
let delayNode: DelayNode | null = null
let timer: number | null = null
let barIndex = 0

function initContext() {
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    ctx = new AudioCtx()
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.22

    // Écho de salle chaleureux façon acoustique de musée
    delayNode = ctx.createDelay(0.6)
    delayNode.delayTime.value = 0.36
    const feedback = ctx.createGain()
    feedback.gain.value = 0.3
    const wet = ctx.createGain()
    wet.gain.value = 0.28

    masterGain.connect(ctx.destination)
    masterGain.connect(delayNode)
    delayNode.connect(feedback)
    feedback.connect(delayNode)
    delayNode.connect(wet)
    wet.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
}

function triggerVoice(
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number
) {
  if (!ctx || !masterGain) return

  const osc = ctx.createOscillator()
  const harmonic = ctx.createOscillator()
  const env = ctx.createGain()
  const filter = ctx.createBiquadFilter()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)

  // Harmonique douce pour une chaleur proche du piano/cordes
  harmonic.type = 'sine'
  harmonic.frequency.setValueAtTime(freq * 2, start)
  const harmGain = ctx.createGain()
  harmGain.gain.value = 0.16

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1600, start)
  filter.frequency.exponentialRampToValueAtTime(650, start + duration)

  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(gainPeak, start + 0.08)
  env.gain.exponentialRampToValueAtTime(gainPeak * 0.45, start + duration * 0.45)
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(filter)
  harmonic.connect(harmGain)
  harmGain.connect(filter)
  filter.connect(env)
  env.connect(masterGain)

  osc.start(start)
  harmonic.start(start)
  osc.stop(start + duration + 0.05)
  harmonic.stop(start + duration + 0.05)
}

function stopLoop() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

function startLoop(theme: ArtworkTheme) {
  stopLoop()
  if (!isEnabled.value) return
  initContext()
  if (!ctx) return

  const score = THEME_SCORES[theme] || THEME_SCORES.Impressionnisme
  barIndex = 0

  const playBar = () => {
    if (!ctx || !isEnabled.value) return
    const chord = score.chords[barIndex % score.chords.length]
    const now = ctx.currentTime
    const durSec = score.tempoMs / 1000

    // Basse profonde de salle
    triggerVoice(chord[0] * 0.5, now, durSec * 1.1, 'sine', 0.28)

    // Arpège mélodique chaud
    chord.forEach((note, i) => {
      triggerVoice(
        note,
        now + i * 0.34,
        durSec * 0.85,
        score.voice,
        Math.max(0.07, 0.16 - i * 0.015)
      )
    })

    barIndex += 1
  }

  playBar()
  timer = window.setInterval(playBar, score.tempoMs)
}

export function useClassicalAudio() {
  const currentScore = computed(
    () => THEME_SCORES[currentTheme.value] || THEME_SCORES.Impressionnisme
  )

  function enableSound(theme?: ArtworkTheme) {
    if (theme) currentTheme.value = theme
    isEnabled.value = true
    isPromptDismissed.value = true
    startLoop(currentTheme.value)
  }

  function disableSound() {
    isEnabled.value = false
    stopLoop()
  }

  function toggleSound(theme?: ArtworkTheme) {
    if (isEnabled.value) disableSound()
    else enableSound(theme)
  }

  function setTheme(theme?: ArtworkTheme | string) {
    const valid =
      theme && theme in THEME_SCORES
        ? (theme as ArtworkTheme)
        : 'Impressionnisme'
    if (currentTheme.value === valid && timer !== null) return
    currentTheme.value = valid
    if (isEnabled.value) {
      startLoop(valid)
    }
  }

  function dismissPrompt() {
    isPromptDismissed.value = true
  }

  return {
    isEnabled,
    isPromptDismissed,
    currentTheme,
    currentScore,
    enableSound,
    disableSound,
    toggleSound,
    setTheme,
    dismissPrompt,
  }
}
