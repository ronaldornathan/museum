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
  bpm: number
  waveform: OscillatorType
  chordNotes: number[][]
}

const THEME_SCORES: Record<ArtworkTheme, ThemeScore> = {
  Portrait: {
    label: 'Nocturne en Fa majeur',
    composer: 'Inspiration Chopin',
    bpm: 58,
    waveform: 'sine',
    chordNotes: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0, 293.66],
      [233.08, 293.66, 349.23, 440.0],
      [196.0, 246.94, 293.66, 349.23],
    ],
  },
  Impressionnisme: {
    label: 'Clair de lune aquatique',
    composer: 'Inspiration Debussy',
    bpm: 54,
    waveform: 'triangle',
    chordNotes: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  Baroque: {
    label: 'Prélude en Ré mineur',
    composer: 'Inspiration Bach',
    bpm: 66,
    waveform: 'triangle',
    chordNotes: [
      [146.83, 220.0, 261.63, 349.23],
      [196.0, 233.08, 293.66, 392.0],
      [164.81, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
    ],
  },
  Expressionnisme: {
    label: 'Élégie en Do mineur',
    composer: 'Inspiration Rachmaninov',
    bpm: 52,
    waveform: 'sawtooth',
    chordNotes: [
      [130.81, 155.56, 196.0, 233.08],
      [174.61, 207.65, 261.63, 311.13],
      [155.56, 196.0, 233.08, 293.66],
      [196.0, 233.08, 293.66, 349.23],
    ],
  },
  Surréalisme: {
    label: 'Gymnopédie rêveuse',
    composer: 'Inspiration Satie',
    bpm: 50,
    waveform: 'sine',
    chordNotes: [
      [196.0, 246.94, 293.66, 369.99],
      [146.83, 185.0, 220.0, 277.18],
      [164.81, 207.65, 246.94, 329.63],
      [130.81, 164.81, 196.0, 246.94],
    ],
  },
  Paysage: {
    label: 'Pastorale du matin',
    composer: 'Inspiration Vivaldi',
    bpm: 60,
    waveform: 'triangle',
    chordNotes: [
      [196.0, 246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63, 440.0],
      [164.81, 196.0, 246.94, 329.63],
      [146.83, 185.0, 220.0, 293.66],
    ],
  },
  Moderne: {
    label: 'Résonance minimaliste',
    composer: 'Inspiration Glass',
    bpm: 64,
    waveform: 'sine',
    chordNotes: [
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
    ],
  },
}

const isEnabled = ref(false)
const isPromptDismissed = ref(false)
const currentTheme = ref<ArtworkTheme>('Impressionnisme')

let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null
let loopTimer: number | null = null
let stepIndex = 0

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    audioCtx = new AudioContextClass()
    masterGain = audioCtx.createGain()
    masterGain.gain.value = 0.08
    masterGain.connect(audioCtx.destination)
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
}

function playNote(
  frequency: number,
  startTime: number,
  duration: number,
  waveform: OscillatorType,
  volume: number
) {
  if (!audioCtx || !masterGain) return

  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  const filter = audioCtx.createBiquadFilter()

  osc.type = waveform
  osc.frequency.setValueAtTime(frequency, startTime)

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(waveform === 'sawtooth' ? 680 : 1400, startTime)
  filter.Q.value = 0.6

  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.14)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(masterGain)

  osc.start(startTime)
  osc.stop(startTime + duration + 0.05)
}

function stopLoop() {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer)
    loopTimer = null
  }
}

function startThemeLoop(theme: ArtworkTheme) {
  stopLoop()
  if (!isEnabled.value) return

  ensureAudioContext()
  if (!audioCtx) return

  const score = THEME_SCORES[theme] || THEME_SCORES.Impressionnisme
  const beatMs = (60 / score.bpm) * 1000 * 2.2
  stepIndex = 0

  const scheduleBar = () => {
    if (!audioCtx || !isEnabled.value) return
    const chord = score.chordNotes[stepIndex % score.chordNotes.length]
    const now = audioCtx.currentTime

    // Basse chaleureuse tenue
    playNote(chord[0] * 0.5, now, (beatMs / 1000) * 1.4, 'sine', 0.24)

    // Arpège classique doux
    chord.forEach((freq, idx) => {
      playNote(
        freq,
        now + idx * 0.28,
        (beatMs / 1000) * 1.15,
        score.waveform,
        0.13 - idx * 0.015
      )
    })

    stepIndex += 1
  }

  scheduleBar()
  loopTimer = window.setInterval(scheduleBar, beatMs)
}

export function useClassicalAudio() {
  const currentScore = computed(
    () => THEME_SCORES[currentTheme.value] || THEME_SCORES.Impressionnisme
  )

  function enableSound(theme?: ArtworkTheme) {
    if (theme) currentTheme.value = theme
    isEnabled.value = true
    isPromptDismissed.value = true
    startThemeLoop(currentTheme.value)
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
    const validTheme =
      theme && theme in THEME_SCORES
        ? (theme as ArtworkTheme)
        : 'Impressionnisme'
    if (currentTheme.value === validTheme && loopTimer !== null) return
    currentTheme.value = validTheme
    if (isEnabled.value) {
      startThemeLoop(validTheme)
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
