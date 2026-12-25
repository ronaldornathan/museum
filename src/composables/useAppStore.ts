import { computed, ref, watch } from 'vue'
import type { ArtworkTheme } from './useClassicalAudio'

export interface Publication {
  id: string | number
  ownerId: string
  title: string
  subtitle: string
  author: string
  image: string
  theme: ArtworkTheme
  year: string
  medium: string
  dimensions: string
  location: string
  description: string
  historicalContext?: string
  artisticAnalysis?: string
  provenance?: string
  license?: string
  likesBy: string[]
  shares: number
  createdAt: string
}

export interface GalleryCollection {
  id: string
  ownerId: string
  ownerName: string
  title: string
  description: string
  theme: ArtworkTheme
  coverImage: string
  publicationIds: Array<string | number>
  savedBy: string[]
  createdAt: string
}

export interface ArtworkComment {
  id: string
  publicationId: string | number
  authorName: string
  body: string
  createdAt: string
}

export interface ContentReport {
  id: string
  targetType: 'publication' | 'comment'
  targetId: string | number
  reason: string
  createdAt: string
}

export interface UserProfile {
  id: string
  name: string
  handle: string
  email: string
  password: string
  bio: string
  avatar: string
  joinedAt: string
}

export interface ToastMessage {
  id: number
  text: string
  tone?: 'info' | 'success' | 'warm'
}

const API_BASE = 'http://localhost:3001/api'

const STORAGE_KEYS = {
  users: 'museum_users_v2',
  session: 'museum_session_v2',
  token: 'museum_api_token_v2',
  publications: 'museum_publications_v2',
  collections: 'museum_collections_v2',
  saved: 'museum_saved_v2',
  comments: 'museum_comments_v2',
  history: 'museum_history_v2',
  reports: 'museum_reports_v2',
}

const defaultPublications: Publication[] = [
  {
    id: 1,
    ownerId: 'system',
    title: 'La Jeune Fille à la perle',
    subtitle: 'Huile sur toile · 1665',
    author: 'Johannes Vermeer',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/800px-Meisje_met_de_parel.jpg',
    theme: 'Portrait',
    year: '1665',
    medium: 'Huile sur toile',
    dimensions: '44,5 × 39 cm',
    location: 'Mauritshuis, La Haye',
    provenance: 'Wikimedia Commons / Mauritshuis',
    license: 'Domaine public',
    description:
      'Chef-d’œuvre de la peinture néerlandaise, ce tronie saisissant capte un regard suspendu dans la lumière douce d’un atelier. Le bleu outremer du turban et l’éclat discret de la perle créent une intimité intemporelle.',
    historicalContext:
      'Réalisée au cœur du Siècle d’or néerlandais à Delft, cette toile illustre le goût pour les études de caractère appelées « tronies ».',
    artisticAnalysis:
      'L’arrière-plan sombre isole la figure et permet aux glacis lumineux du visage et de la perle de rayonner avec une économie de moyens remarquable.',
    likesBy: ['demo-1', 'demo-2', 'demo-3', 'demo-4'],
    shares: 18,
    createdAt: '2026-11-28',
  },
  {
    id: 2,
    ownerId: 'system',
    title: 'Impression, soleil levant',
    subtitle: 'Huile sur toile · 1872',
    author: 'Claude Monet',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/5/54/Claude_Monet,_Impression,_soleil_levant.jpg',
    theme: 'Impressionnisme',
    year: '1872',
    medium: 'Huile sur toile',
    dimensions: '48 × 63 cm',
    location: 'Musée Marmottan Monet, Paris',
    provenance: 'Wikimedia Commons / Musée Marmottan Monet',
    license: 'Domaine public',
    description:
      'Peinte au lever du jour sur le port du Havre, cette toile a donné son nom à tout le mouvement impressionniste. Les reflets orangés dansant sur une brume bleutée privilégient la sensation à la ligne stricte.',
    historicalContext:
      'Présentée lors de la première exposition des artistes indépendants en 1874, elle suscita un débat vif qui marqua l’entrée dans la peinture moderne.',
    artisticAnalysis:
      'Le contraste chaud-froid entre le soleil orange et le port bleu-gris crée une vibration optique immédiate.',
    likesBy: ['demo-1', 'demo-2', 'demo-5'],
    shares: 24,
    createdAt: '2026-11-30',
  },
  {
    id: 3,
    ownerId: 'system',
    title: 'Le Cri',
    subtitle: 'Tempera sur carton · 1893',
    author: 'Edvard Munch',
    image: 'https://upload.wikimedia.org/wikipedia/commons/f/f4/The_Scream.jpg',
    theme: 'Expressionnisme',
    year: '1893',
    medium: 'Tempera et pastel sur carton',
    dimensions: '91 × 73,5 cm',
    location: 'Musée national, Oslo',
    provenance: 'Wikimedia Commons / Nasjonalmuseet',
    license: 'Domaine public',
    description:
      'Un ciel incandescent ondule au-dessus du fjord d’Oslo tandis qu’une silhouette absorbe la vibration du monde. Une exploration radicale de l’émotion humaine et de la couleur expressive.',
    historicalContext:
      'Inspirée par une promenade au crépuscule à Oslo décrite dans le journal de Munch, l’œuvre appartient à sa série « La Frise de la vie ».',
    artisticAnalysis:
      'Les courbes sinueuses du ciel et de l’eau s’opposent aux lignes droites fuyantes du pont, accentuant la tension émotionnelle.',
    likesBy: ['demo-2', 'demo-3', 'demo-4', 'demo-6'],
    shares: 31,
    createdAt: '2026-12-02',
  },
  {
    id: 4,
    ownerId: 'system',
    title: 'La Persistance de la mémoire',
    subtitle: 'Huile sur toile · 1931',
    author: 'Salvador Dalí',
    image:
      'https://upload.wikimedia.org/wikipedia/en/d/dd/The_Persistence_of_Memory.jpg',
    theme: 'Surréalisme',
    year: '1931',
    medium: 'Huile sur toile',
    dimensions: '24 × 33 cm',
    location: 'MoMA, New York',
    provenance: 'Collection historique / référence documentaire',
    license: 'Usage pédagogique / référence',
    description:
      'Les célèbres montres molles fondent dans un paysage catalan baigné d’une lumière dorée crépusculaire. Dalí interroge avec poésie la malléabilité du temps dans l’univers du rêve.',
    historicalContext:
      'Chef-d’œuvre du surréalisme peint en Catalogne, l’œuvre entre dans les collections du MoMA dès 1934.',
    artisticAnalysis:
      'Une facture très précise de type miniaturiste contraste avec la logique onirique des formes souples.',
    likesBy: ['demo-1', 'demo-3', 'demo-5', 'demo-7'],
    shares: 27,
    createdAt: '2026-12-04',
  },
  {
    id: 5,
    ownerId: 'system',
    title: 'American Gothic',
    subtitle: 'Huile sur panneau · 1930',
    author: 'Grant Wood',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg/497px-Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg',
    theme: 'Portrait',
    year: '1930',
    medium: 'Huile sur isorel',
    dimensions: '78 × 65,3 cm',
    location: 'Art Institute of Chicago',
    provenance: 'Wikimedia Commons / Google Art Project',
    license: 'Domaine public',
    description:
      'Un portrait devenu icône culturelle où rigueur architecturale et humanité sobre dialoguent devant une maison de style gothique charpentier de l’Iowa.',
    historicalContext:
      'Peinte au début de la Grande Dépression, l’œuvre fut immédiatement remarquée à Chicago pour son réalisme précis.',
    artisticAnalysis:
      'La fenêtre en ogive, les verticales des vêtements et la fourche structurent une composition d’une grande discipline géométrique.',
    likesBy: ['demo-1', 'demo-4'],
    shares: 12,
    createdAt: '2026-12-06',
  },
  {
    id: 6,
    ownerId: 'system',
    title: 'Lumière contemporaine',
    subtitle: 'Exposition moderne',
    author: 'Es Baluard Collection',
    image: 'https://images.unsplash.com/photo-1566993850067-bb8df9c9807e',
    theme: 'Moderne',
    year: '2024',
    medium: 'Installation & pigments',
    dimensions: 'Variable',
    location: 'Palma de Majorque',
    provenance: 'Unsplash (licence libre)',
    license: 'Licence Unsplash',
    description:
      'Un dialogue lumineux entre architecture minérale et abstraction contemporaine, pensé comme un espace de calme et de respiration visuelle.',
    likesBy: ['demo-2', 'demo-5'],
    shares: 9,
    createdAt: '2026-12-08',
  },
  {
    id: 7,
    ownerId: 'system',
    title: 'Deux Satyres',
    subtitle: 'Huile sur panneau · 1618',
    author: 'Peter Paul Rubens',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/9/9b/Peter_Paul_Rubens_-_Two_Satyrs_-_WGA20303.jpg',
    theme: 'Baroque',
    year: '1618',
    medium: 'Huile sur bois',
    dimensions: '76 × 61 cm',
    location: 'Alte Pinakothek, Munich',
    provenance: 'Wikimedia Commons / Web Gallery of Art',
    license: 'Domaine public',
    description:
      'Toute la fougue baroque de Rubens s’exprime dans le modelé chaleureux des carnations, la richesse des ombres et l’énergie de la scène mythologique.',
    likesBy: ['demo-3', 'demo-6'],
    shares: 11,
    createdAt: '2026-12-09',
  },
  {
    id: 8,
    ownerId: 'system',
    title: 'Paysage classique héroïque',
    subtitle: 'Huile sur toile · XVIIe s.',
    author: 'Nicolas Poussin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/3/37/Nicolas_Poussin_037.jpg',
    theme: 'Paysage',
    year: '1648',
    medium: 'Huile sur toile',
    dimensions: '119 × 179 cm',
    location: 'Musée du Louvre, Paris',
    provenance: 'Wikimedia Commons',
    license: 'Domaine public',
    description:
      'Une nature ordonnée comme une symphonie architecturale : arbres sculptés par la lumière, ciel apaisé et équilibre harmonieux entre premier plan et horizon.',
    likesBy: ['demo-1', 'demo-7'],
    shares: 8,
    createdAt: '2026-12-11',
  },
  {
    id: 9,
    ownerId: 'system',
    title: 'Évasion pastorale',
    subtitle: 'Huile sur toile · XVIIIe s.',
    author: 'Thomas Gainsborough',
    image: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Thomas_Gainsborough_015.jpg',
    theme: 'Paysage',
    year: '1770',
    medium: 'Huile sur toile',
    dimensions: '127 × 101 cm',
    location: 'National Gallery, Londres',
    provenance: 'Wikimedia Commons',
    license: 'Domaine public',
    description:
      'Une touche aérienne et des teintes dorées typiques du siècle des Lumières, où la tendresse du paysage anglais enveloppe les personnages.',
    likesBy: ['demo-2', 'demo-4'],
    shares: 14,
    createdAt: '2026-12-13',
  },
  {
    id: 10,
    ownerId: 'system',
    title: 'Portrait de cour',
    subtitle: 'Huile sur toile · XVIIe s.',
    author: 'Antoine van Dyck',
    image: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Anthonis_van_Dyck_050.jpg',
    theme: 'Portrait',
    year: '1635',
    medium: 'Huile sur toile',
    dimensions: '132 × 108 cm',
    location: 'Collection Royale',
    provenance: 'Wikimedia Commons',
    license: 'Domaine public',
    description:
      'Élégance souveraine et maîtrise des étoffes : Van Dyck sublime la posture de son modèle par une lumière rasante d’une grande finesse.',
    likesBy: ['demo-1', 'demo-3'],
    shares: 7,
    createdAt: '2026-12-15',
  },
  {
    id: 11,
    ownerId: 'system',
    title: 'Composition baroque',
    subtitle: 'Huile sur toile · XVIIe s.',
    author: 'Peter Paul Rubens',
    image: 'https://upload.wikimedia.org/wikipedia/commons/9/93/Peter_Paul_Rubens_011.jpg',
    theme: 'Baroque',
    year: '1625',
    medium: 'Huile sur toile',
    dimensions: '185 × 140 cm',
    location: 'Musées Royaux, Bruxelles',
    provenance: 'Wikimedia Commons',
    license: 'Domaine public',
    description:
      'Une grande diagonale dynamique entraîne le regard à travers des draperies chatoyantes et des contrastes chaleureux.',
    likesBy: ['demo-5'],
    shares: 10,
    createdAt: '2026-12-17',
  },
  {
    id: 12,
    ownerId: 'system',
    title: 'Étude lumineuse',
    subtitle: 'Huile sur toile · XVIIe s.',
    author: 'Peter Paul Rubens',
    image: 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Peter_Paul_Rubens_101.jpg',
    theme: 'Baroque',
    year: '1632',
    medium: 'Huile sur toile',
    dimensions: '98 × 74 cm',
    location: 'Kunsthistorisches Museum, Vienne',
    provenance: 'Wikimedia Commons',
    license: 'Domaine public',
    description:
      'La virtuosité du pinceau alliée à des glacis d’ambre révèle toute la chaleur et la vitalité de l’atelier flamand.',
    likesBy: ['demo-2', 'demo-6'],
    shares: 6,
    createdAt: '2026-12-19',
  },
]

const defaultCollections: GalleryCollection[] = [
  {
    id: 'col-lumiere',
    ownerId: 'system',
    ownerName: 'Galerie Musée',
    title: 'Lumières & Atmosphères',
    description:
      'Des aubes brumeuses aux espaces contemporains baignés de soleil.',
    theme: 'Impressionnisme',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/5/54/Claude_Monet,_Impression,_soleil_levant.jpg',
    publicationIds: [2, 6, 8, 9],
    savedBy: ['demo-1'],
    createdAt: '2026-12-01',
  },
  {
    id: 'col-portraits',
    ownerId: 'system',
    ownerName: 'Galerie Musée',
    title: 'Regards Immortels',
    description:
      'Des visages qui traversent les siècles et parlent sans un mot.',
    theme: 'Portrait',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/800px-Meisje_met_de_parel.jpg',
    publicationIds: [1, 5, 10],
    savedBy: ['demo-2'],
    createdAt: '2026-12-05',
  },
  {
    id: 'col-baroque',
    ownerId: 'system',
    ownerName: 'Galerie Musée',
    title: 'Chaleur Baroque',
    description:
      'Mouvement, ombres dorées et intensité théâtrale des maîtres flamands.',
    theme: 'Baroque',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/9/9b/Peter_Paul_Rubens_-_Two_Satyrs_-_WGA20303.jpg',
    publicationIds: [7, 11, 12],
    savedBy: [],
    createdAt: '2026-12-10',
  },
  {
    id: 'col-reves',
    ownerId: 'system',
    ownerName: 'Galerie Musée',
    title: 'Songes & Émotions',
    description:
      'Entre surréalisme poétique et expressionnisme incandescent.',
    theme: 'Surréalisme',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/en/d/dd/The_Persistence_of_Memory.jpg',
    publicationIds: [3, 4],
    savedBy: ['demo-3'],
    createdAt: '2026-12-12',
  },
]

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const users = ref<UserProfile[]>(loadJson(STORAGE_KEYS.users, []))
const currentUserId = ref<string | null>(
  localStorage.getItem(STORAGE_KEYS.session)
)
const publications = ref<Publication[]>(
  loadJson(STORAGE_KEYS.publications, defaultPublications)
)
const collections = ref<GalleryCollection[]>(
  loadJson(STORAGE_KEYS.collections, defaultCollections)
)
const savedMap = ref<Record<string, Array<string | number>>>(
  loadJson(STORAGE_KEYS.saved, {})
)
const comments = ref<ArtworkComment[]>(loadJson(STORAGE_KEYS.comments, []))
const visitHistory = ref<Array<string | number>>(
  loadJson(STORAGE_KEYS.history, [])
)
const reports = ref<ContentReport[]>(loadJson(STORAGE_KEYS.reports, []))
const toasts = ref<ToastMessage[]>([])

watch(users, (v) => localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(v)), {
  deep: true,
})
watch(currentUserId, (v) => {
  if (v) localStorage.setItem(STORAGE_KEYS.session, v)
  else localStorage.removeItem(STORAGE_KEYS.session)
})
watch(
  publications,
  (v) => localStorage.setItem(STORAGE_KEYS.publications, JSON.stringify(v)),
  { deep: true }
)
watch(
  collections,
  (v) => localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(v)),
  { deep: true }
)
watch(savedMap, (v) => localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(v)), {
  deep: true,
})
watch(
  comments,
  (v) => localStorage.setItem(STORAGE_KEYS.comments, JSON.stringify(v)),
  { deep: true }
)
watch(
  visitHistory,
  (v) => localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(v)),
  { deep: true }
)
watch(
  reports,
  (v) => localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(v)),
  { deep: true }
)

let toastSeq = 0
let lastRandomId: string | number | null = null

function pushToast(text: string, tone: ToastMessage['tone'] = 'info') {
  const id = ++toastSeq
  toasts.value.push({ id, text, tone })
  window.setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 2800)
}

export function useAppStore() {
  const currentUser = computed(
    () => users.value.find((u) => u.id === currentUserId.value) ?? null
  )
  const isAuthenticated = computed(() => Boolean(currentUser.value))

  function register(name: string, email: string, password: string) {
    const normalized = email.trim().toLowerCase()
    if (users.value.some((u) => u.email === normalized)) {
      return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' }
    }
    const cleanName = name.trim()
    const handle =
      '@' +
      cleanName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, 18)
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: cleanName,
      handle: handle.length > 1 ? handle : '@visiteur',
      email: normalized,
      password,
      bio: 'Amoureux d’art, de lumière et de belles histoires visuelles.',
      avatar: `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(cleanName || normalized)}`,
      joinedAt: new Date().toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      }),
    }
    users.value.push(newUser)
    currentUserId.value = newUser.id
    pushToast(`Bienvenue au musée, ${cleanName}`, 'warm')
    return { ok: true }
  }

  function login(email: string, password: string) {
    const normalized = email.trim().toLowerCase()
    const found = users.value.find(
      (u) => u.email === normalized && u.password === password
    )
    if (!found) {
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' }
    }
    currentUserId.value = found.id
    pushToast(`Heureux de vous revoir, ${found.name}`, 'warm')
    return { ok: true }
  }

  function logout() {
    currentUserId.value = null
    localStorage.removeItem(STORAGE_KEYS.token)
    pushToast('À très vite dans la galerie')
  }

  function updateProfile(
    patch: Partial<Pick<UserProfile, 'name' | 'bio' | 'avatar' | 'handle'>>
  ) {
    if (!currentUser.value) return
    Object.assign(currentUser.value, patch)
    pushToast('Profil mis à jour', 'success')
  }

  function getPublicationById(id: string | number) {
    return publications.value.find((p) => String(p.id) === String(id)) ?? null
  }

  // Envoi d'un fichier image (API SQLite /api/upload si lancée, sinon DataURL local)
  async function uploadImageFile(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) {
      throw new Error('Veuillez sélectionner un fichier image valide.')
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('L’image ne doit pas dépasser 5 Mo.')
    }

    const token = localStorage.getItem(STORAGE_KEYS.token)
    if (token) {
      try {
        const form = new FormData()
        form.append('image', file)
        const res = await fetch(`${API_BASE}/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        })
        if (res.ok) {
          const data = await res.json()
          if (data?.url) return data.url
        }
      } catch {
        // Fallback local si le serveur SQLite n'est pas démarré
      }
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Impossible de lire ce fichier.'))
      reader.readAsDataURL(file)
    })
  }

  function addPublication(payload: {
    title: string
    subtitle?: string
    image: string
    theme: ArtworkTheme
    description?: string
    medium?: string
    year?: string
    location?: string
  }) {
    if (!currentUser.value) return null
    const pub: Publication = {
      id: `pub-${Date.now()}`,
      ownerId: currentUser.value.id,
      title: payload.title.trim(),
      subtitle:
        payload.subtitle?.trim() ||
        `${payload.medium?.trim() || 'Œuvre originale'} · ${payload.year?.trim() || new Date().getFullYear()}`,
      author: currentUser.value.name,
      image: payload.image.trim(),
      theme: payload.theme,
      year: payload.year?.trim() || String(new Date().getFullYear()),
      medium: payload.medium?.trim() || 'Technique mixte',
      dimensions: 'Format galerie',
      location: payload.location?.trim() || 'Collection personnelle',
      provenance: 'Publication utilisateur',
      license: 'Droits réservés à l’auteur',
      description:
        payload.description?.trim() ||
        'Une nouvelle création exposée dans la galerie communautaire.',
      likesBy: [],
      shares: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    publications.value.unshift(pub)
    pushToast('Publication ajoutée à la galerie', 'success')
    return pub
  }

  function deletePublication(id: string | number) {
    if (!currentUser.value) return
    publications.value = publications.value.filter(
      (p) => !(String(p.id) === String(id) && p.ownerId === currentUser.value!.id)
    )
    collections.value.forEach((col) => {
      col.publicationIds = col.publicationIds.filter(
        (pid) => String(pid) !== String(id)
      )
    })
    pushToast('Publication supprimée')
  }

  function getActiveActorId() {
    return currentUser.value?.id ?? 'guest-local'
  }

  function isLiked(pubId: string | number) {
    const pub = getPublicationById(pubId)
    return pub ? pub.likesBy.includes(getActiveActorId()) : false
  }

  function toggleLike(pubId: string | number) {
    const pub = getPublicationById(pubId)
    if (!pub) return false
    const actor = getActiveActorId()
    const idx = pub.likesBy.indexOf(actor)
    if (idx >= 0) {
      pub.likesBy.splice(idx, 1)
      return false
    } else {
      pub.likesBy.push(actor)
      return true
    }
  }

  function isSaved(pubId: string | number) {
    const actor = getActiveActorId()
    return (savedMap.value[actor] ?? []).some(
      (id) => String(id) === String(pubId)
    )
  }

  function toggleSave(pubId: string | number) {
    const actor = getActiveActorId()
    const list = [...(savedMap.value[actor] ?? [])]
    const idx = list.findIndex((id) => String(id) === String(pubId))
    if (idx >= 0) {
      list.splice(idx, 1)
      savedMap.value[actor] = list
      pushToast('Retiré de vos favoris')
      return false
    } else {
      list.push(pubId)
      savedMap.value[actor] = list
      pushToast('Ajouté à vos favoris', 'warm')
      return true
    }
  }

  // Commentaires
  function getComments(pubId: string | number) {
    return comments.value.filter(
      (c) => String(c.publicationId) === String(pubId)
    )
  }

  function addComment(pubId: string | number, body: string) {
    const clean = body.trim()
    if (!clean) return
    comments.value.unshift({
      id: `cmt-${Date.now()}`,
      publicationId: pubId,
      authorName: currentUser.value?.name || 'Visiteur',
      body: clean.slice(0, 500),
      createdAt: new Date().toLocaleDateString('fr-FR'),
    })
    pushToast('Commentaire publié', 'success')
  }

  // Signalement
  function reportContent(
    targetType: 'publication' | 'comment',
    targetId: string | number,
    reason: string
  ) {
    reports.value.push({
      id: `rep-${Date.now()}`,
      targetType,
      targetId,
      reason,
      createdAt: new Date().toISOString(),
    })
    pushToast('Signalement enregistré. Merci pour votre vigilance.', 'warm')
  }

  // Carnet de visite
  function recordVisit(pubId: string | number) {
    visitHistory.value = [
      pubId,
      ...visitHistory.value.filter((id) => String(id) !== String(pubId)),
    ].slice(0, 12)
  }

  function clearHistory() {
    visitHistory.value = []
    pushToast('Historique de visite effacé')
  }

  const recentVisitedPublications = computed(() =>
    visitHistory.value
      .map((id) => getPublicationById(id))
      .filter((p): p is Publication => Boolean(p))
  )

  // Découverte aléatoire sans répétition immédiate
  function getRandomPublication(): Publication | null {
    if (!publications.value.length) return null
    const pool = publications.value.filter(
      (p) => String(p.id) !== String(lastRandomId)
    )
    const list = pool.length ? pool : publications.value
    const picked = list[Math.floor(Math.random() * list.length)]
    lastRandomId = picked.id
    return picked
  }

  // Collections
  function createCollection(payload: {
    title: string
    description: string
    theme: ArtworkTheme
    publicationIds: Array<string | number>
  }) {
    if (!currentUser.value) return null
    const firstPub = publications.value.find((p) =>
      payload.publicationIds.some((id) => String(id) === String(p.id))
    )
    const col: GalleryCollection = {
      id: `col-${Date.now()}`,
      ownerId: currentUser.value.id,
      ownerName: currentUser.value.name,
      title: payload.title.trim(),
      description:
        payload.description.trim() ||
        'Une sélection personnelle autour d’une émotion visuelle.',
      theme: payload.theme,
      coverImage:
        firstPub?.image || publications.value[0]?.image || '/museum-hall.jpg',
      publicationIds: payload.publicationIds,
      savedBy: [],
      createdAt: new Date().toISOString().slice(0, 10),
    }
    collections.value.unshift(col)
    pushToast('Collection publiée', 'success')
    return col
  }

  function deleteCollection(collectionId: string) {
    if (!currentUser.value) return
    collections.value = collections.value.filter(
      (c) => !(c.id === collectionId && c.ownerId === currentUser.value!.id)
    )
    pushToast('Collection supprimée')
  }

  function isCollectionSaved(collectionId: string) {
    const col = collections.value.find((c) => c.id === collectionId)
    return col ? col.savedBy.includes(getActiveActorId()) : false
  }

  function toggleCollectionSave(collectionId: string) {
    const col = collections.value.find((c) => c.id === collectionId)
    if (!col) return false
    const actor = getActiveActorId()
    const idx = col.savedBy.indexOf(actor)
    if (idx >= 0) {
      col.savedBy.splice(idx, 1)
      pushToast('Collection retirée des favoris')
      return false
    } else {
      col.savedBy.push(actor)
      pushToast('Collection enregistrée', 'warm')
      return true
    }
  }

  function addPublicationToCollection(
    collectionId: string,
    pubId: string | number
  ) {
    const col = collections.value.find((c) => c.id === collectionId)
    if (!col) return
    if (!col.publicationIds.some((id) => String(id) === String(pubId))) {
      col.publicationIds.push(pubId)
      const pub = getPublicationById(pubId)
      if (!col.coverImage && pub) col.coverImage = pub.image
      pushToast(`Ajoutée à « ${col.title} »`, 'success')
    } else {
      pushToast(`Déjà dans « ${col.title} »`)
    }
  }

  async function shareItem(options: {
    title: string
    text: string
    hashPath: string
    pubId?: string | number
  }) {
    const url = `${window.location.origin}${window.location.pathname}#${options.hashPath}`
    if (options.pubId !== undefined) {
      const pub = getPublicationById(options.pubId)
      if (pub) pub.shares += 1
    }
    try {
      if (navigator.share) {
        await navigator.share({ title: options.title, text: options.text, url })
        pushToast('Merci du partage !', 'success')
        return
      }
    } catch {
      // Fallback copie
    }
    try {
      await navigator.clipboard.writeText(url)
      pushToast('Lien copié dans le presse-papiers', 'success')
    } catch {
      pushToast('Lien prêt : ' + options.hashPath)
    }
  }

  const myPublications = computed(() =>
    currentUser.value
      ? publications.value.filter((p) => p.ownerId === currentUser.value!.id)
      : []
  )

  const myLikedPublications = computed(() => {
    const actor = getActiveActorId()
    return publications.value.filter((p) => p.likesBy.includes(actor))
  })

  const mySavedPublications = computed(() => {
    const actor = getActiveActorId()
    const ids = savedMap.value[actor] ?? []
    return publications.value.filter((p) =>
      ids.some((id) => String(id) === String(p.id))
    )
  })

  const likedOnMyPublications = computed(() =>
    myPublications.value.filter((p) => p.likesBy.length > 0)
  )

  const totalLikesReceived = computed(() =>
    myPublications.value.reduce((acc, p) => acc + p.likesBy.length, 0)
  )

  const myCollections = computed(() =>
    currentUser.value
      ? collections.value.filter((c) => c.ownerId === currentUser.value!.id)
      : []
  )

  const savedCollections = computed(() => {
    const actor = getActiveActorId()
    return collections.value.filter((c) => c.savedBy.includes(actor))
  })

  return {
    currentUser,
    isAuthenticated,
    publications,
    collections,
    toasts,
    recentVisitedPublications,
    myPublications,
    myLikedPublications,
    mySavedPublications,
    likedOnMyPublications,
    totalLikesReceived,
    myCollections,
    savedCollections,
    register,
    login,
    logout,
    updateProfile,
    getPublicationById,
    uploadImageFile,
    addPublication,
    deletePublication,
    isLiked,
    toggleLike,
    isSaved,
    toggleSave,
    getComments,
    addComment,
    reportContent,
    recordVisit,
    clearHistory,
    getRandomPublication,
    createCollection,
    deleteCollection,
    isCollectionSaved,
    toggleCollectionSave,
    addPublicationToCollection,
    shareItem,
    pushToast,
  }
}
