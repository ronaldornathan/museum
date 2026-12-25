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
  tempoMs: number // durée d'une mesure en millisecondes (et non un tempo en BPM)
  voice: OscillatorType
  chords: number[][] // en hertz, calculés à partir des noms de notes
}

// ---------------------------------------------------------------------------
// Notes -> fréquences (tempérament égal, La4 = 440 Hz)
// ---------------------------------------------------------------------------

// Décalage en demi-tons de chaque lettre par rapport à Do (C).
const LETTRES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

function frequence(nom: string): number {
  const m = /^([A-G])(#|b)?(\d)$/.exec(nom)
  if (!m) throw new Error(`Note invalide : ${nom}`)
  const alteration = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0
  const midi = (Number(m[3]) + 1) * 12 + LETTRES[m[1]!]! + alteration
  return 440 * Math.pow(2, (midi - 69) / 12)
}

// Écriture compacte d'une suite d'accords : une chaîne par accord, basse en premier.
function accords(...liste: string[]): number[][] {
  return liste.map((accord) => accord.split(' ').map(frequence))
}

const THEME_SCORES: Record<ArtworkTheme, ThemeScore> = {
  Portrait: {
    label: 'Nocturne en Fa majeur',
    composer: 'Inspiration Chopin',
    tempoMs: 2800,
    voice: 'sine',
    chords: accords('F3 A3 C4 E4 A4', 'D3 F3 A3 D4 F4', 'Bb3 D4 F4 A4 C5', 'G3 B3 D4 F4 A4'),
  },
  Impressionnisme: {
    label: 'Clair de lune aquatique',
    composer: 'Inspiration Debussy',
    tempoMs: 3100,
    voice: 'triangle',
    chords: accords('C4 E4 G4 B4 D5', 'A3 C4 E4 G4 B4', 'F3 A3 C4 E4 A4', 'G3 B3 D4 G4 B4'),
  },
  Baroque: {
    label: 'Prélude en Ré mineur',
    composer: 'Inspiration Bach',
    tempoMs: 2400,
    voice: 'triangle',
    chords: accords('D3 A3 C4 F4 A4', 'G3 Bb3 D4 G4 Bb4', 'E3 A3 C4 E4 A4', 'C3 G3 B3 E4 G4'),
  },
  Expressionnisme: {
    label: 'Élégie en Do mineur',
    composer: 'Inspiration Rachmaninov',
    tempoMs: 3000,
    voice: 'triangle',
    chords: accords('C3 Eb3 G3 Bb3 Eb4', 'F3 Ab3 C4 Eb4 G4', 'Eb3 G3 Bb3 D4 G4', 'G3 Bb3 D4 F4 Bb4'),
  },
  Surréalisme: {
    label: 'Gymnopédie rêveuse',
    composer: 'Inspiration Satie',
    tempoMs: 3200,
    voice: 'sine',
    chords: accords('G3 B3 D4 F#4 B4', 'D3 F#3 A3 C#4 F#4', 'E3 G#3 B3 E4 G#4', 'C3 E3 G3 B3 E4'),
  },
  Paysage: {
    label: 'Pastorale du matin',
    composer: 'Inspiration Vivaldi',
    tempoMs: 2600,
    voice: 'triangle',
    chords: accords('G3 B3 D4 G4 B4', 'A3 C4 E4 A4 C5', 'E3 G3 B3 E4 G4', 'D3 F#3 A3 D4 F#4'),
  },
  Moderne: {
    label: 'Résonance minimaliste',
    composer: 'Inspiration Glass',
    tempoMs: 2500,
    voice: 'sine',
    chords: accords('A3 C4 E4 A4 C5', 'F3 A3 C4 F4 A4', 'G3 B3 D4 G4 B4', 'E3 G3 B3 E4 G4'),
  },
}

// ---------------------------------------------------------------------------
// État partagé
// ---------------------------------------------------------------------------

const isEnabled = ref(false)
const isPromptDismissed = ref(false)
const currentTheme = ref<ArtworkTheme>('Impressionnisme')

/** Tout ce qui sonne pour une lecture donnée : on peut ainsi l'éteindre d'un bloc. */
interface Session {
  entree: GainNode // volume général de la lecture
  sortie: GainNode // sert au fondu de fermeture (son direct ET écho)
  noeuds: AudioNode[] // à déconnecter à la fin
  oscillateurs: Set<OscillatorNode>
}

const AVANCE_S = 1.5 // couvre une minuterie ralentie à 1 s (onglet en arrière-plan)
const REVEIL_MS = 200 // fréquence de réveil du planificateur
const FONDU_S = 0.15 // durée du fondu quand on coupe ou change de thème

let ctx: AudioContext | null = null
let session: Session | null = null
let score: ThemeScore = THEME_SCORES.Impressionnisme
let timer: number | null = null
let barIndex = 0
let prochaineMesure = 0 // date de la prochaine mesure, sur l'horloge audio

function initContext() {
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AudioCtx()
  }
  if (ctx.state !== 'running') {
    // Dès que le contexte démarre, on planifie sans attendre le prochain réveil.
    ctx.resume().then(planifier).catch(() => {})
  }
}

// Même routage que l'original : son direct + écho à réinjection.
function creerSession(audio: AudioContext): Session {
  const entree = audio.createGain()
  const sortie = audio.createGain()
  const delay = audio.createDelay(0.6)
  const feedback = audio.createGain()
  const wet = audio.createGain()

  entree.gain.value = 0.22
  delay.delayTime.value = 0.36
  feedback.gain.value = 0.3 // inférieur à 1, sinon l'écho s'amplifie sans fin
  wet.gain.value = 0.28

  entree.connect(sortie)
  entree.connect(delay)
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(wet)
  wet.connect(sortie)
  sortie.connect(audio.destination)

  return { entree, sortie, noeuds: [entree, sortie, delay, feedback, wet], oscillateurs: new Set() }
}

function fermerSession() {
  if (!ctx || !session) return
  const ancienne = session
  session = null

  const t = ctx.currentTime
  ancienne.sortie.gain.setValueAtTime(ancienne.sortie.gain.value, t)
  ancienne.sortie.gain.linearRampToValueAtTime(0, t + FONDU_S)
  // Arrête aussi les notes programmées qui n'ont pas encore commencé.
  ancienne.oscillateurs.forEach((osc) => osc.stop(t + FONDU_S))
  window.setTimeout(() => ancienne.noeuds.forEach((n) => n.disconnect()), FONDU_S * 1000 + 100)
}

function triggerVoice(
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number
) {
  if (!ctx || !session) return
  const cible = session

  const osc = ctx.createOscillator()
  const harmonic = ctx.createOscillator()
  const harmGain = ctx.createGain()
  const env = ctx.createGain()
  const filter = ctx.createBiquadFilter()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)

  // Harmonique à l'octave, faible, pour épaissir le timbre
  harmonic.type = 'sine'
  harmonic.frequency.setValueAtTime(freq * 2, start)
  harmGain.gain.value = 0.16

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1600, start)
  filter.frequency.exponentialRampToValueAtTime(650, start + duration)

  // Enveloppe : une rampe exponentielle ne peut pas partir de 0, d'où 0,0001
  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(gainPeak, start + 0.08)
  env.gain.exponentialRampToValueAtTime(gainPeak * 0.45, start + duration * 0.45)
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(filter)
  harmonic.connect(harmGain)
  harmGain.connect(filter)
  filter.connect(env)
  env.connect(cible.entree)

  for (const source of [osc, harmonic]) {
    source.start(start)
    source.stop(start + duration + 0.05)
    cible.oscillateurs.add(source)
    source.onended = () => cible.oscillateurs.delete(source) // évite que la liste grossisse
  }
}

function playBar(start: number) {
  const chord = score.chords[barIndex % score.chords.length]!
  const durSec = score.tempoMs / 1000

  // Basse : première note de l'accord, une octave plus bas
  triggerVoice(chord[0]! * 0.5, start, durSec * 1.1, 'sine', 0.28)

  // Arpège montant : une note toutes les 0,34 s
  chord.forEach((note, i) => {
    triggerVoice(note, start + i * 0.34, durSec * 0.85, score.voice, 0.16 - i * 0.015)
  })

  barIndex += 1
}

// La minuterie ne donne pas le rythme : elle programme à l'avance sur l'horloge audio.
function planifier() {
  if (!ctx || !session || !isEnabled.value) return
  // Contexte suspendu : son horloge est figée, on empilerait les mesures.
  if (ctx.state !== 'running') return
  // En retard (démarrage, page gelée) : on se recale au lieu de rattraper en rafale.
  if (prochaineMesure <= ctx.currentTime) prochaineMesure = ctx.currentTime + 0.05

  while (prochaineMesure < ctx.currentTime + AVANCE_S) {
    playBar(prochaineMesure)
    prochaineMesure += score.tempoMs / 1000
  }
}

function stopLoop() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
  fermerSession()
}

function startLoop(theme: ArtworkTheme) {
  stopLoop()
  if (!isEnabled.value) return
  initContext()
  if (!ctx) return

  score = THEME_SCORES[theme]
  session = creerSession(ctx)
  barIndex = 0
  prochaineMesure = 0

  planifier()
  timer = window.setInterval(planifier, REVEIL_MS)
}

// Vrai seulement pour un thème réellement défini (pas 'toString' ou 'constructor').
function estUnTheme(nom: string): nom is ArtworkTheme {
  return Object.prototype.hasOwnProperty.call(THEME_SCORES, nom)
}

export function useClassicalAudio() {
  const currentScore = computed(() => THEME_SCORES[currentTheme.value])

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
    const valid: ArtworkTheme = theme && estUnTheme(theme) ? theme : 'Impressionnisme'
    if (currentTheme.value === valid && timer !== null) return
    currentTheme.value = valid
    if (isEnabled.value) startLoop(valid)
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