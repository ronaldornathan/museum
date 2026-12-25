import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { db, initSchema } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, 'uploads')
fs.mkdirSync(uploadsDir, { recursive: true })

initSchema()

const app = express()
const PORT = Number(process.env.PORT || 3001)
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex')

app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use('/uploads', express.static(uploadsDir))

// Hachage sécurisé des mots de passe (scrypt + sel aléatoire)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, stored) {
  const [salt, keyHex] = String(stored || '').split(':')
  if (!salt || !keyHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const storedBuf = Buffer.from(keyHex, 'hex')
  return (
    derived.length === storedBuf.length &&
    crypto.timingSafeEqual(derived, storedBuf)
  )
}

// Jeton signé HMAC-SHA256
function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url')
  return `${data}.${sig}`
}

function readToken(req) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  if (!token) return null
  const [data, sig] = token.split('.')
  if (!data || !sig) return null
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url')
  if (sig !== expected) return null
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

function requireAuth(req, res, next) {
  const session = readToken(req)
  if (!session?.userId) {
    return res.status(401).json({ error: 'Authentification requise.' })
  }
  const user = db
    .prepare('SELECT id, name, handle, email, bio, avatar, role, joined_at FROM users WHERE id = ?')
    .get(session.userId)
  if (!user) {
    return res.status(401).json({ error: 'Session invalide.' })
  }
  req.user = user
  next()
}

// Téléversement sécurisé d'images (MIME strict + 5 Mo max)
const allowedTypes = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
])

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = allowedTypes.get(file.mimetype) || '.jpg'
      cb(null, `art-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedTypes.has(file.mimetype)) {
      return cb(new Error('Format d’image non pris en charge (JPG, PNG, WebP, GIF).'))
    }
    cb(null, true)
  },
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite' })
})

// --- Auth ---
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {}
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      error: 'Nom, e-mail et mot de passe (6 caractères min.) requis.',
    })
  }
  const normalized = email.trim().toLowerCase()
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(normalized)
  if (exists) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cet e-mail.' })
  }
  const id = `user-${crypto.randomUUID()}`
  const baseHandle =
    '@' +
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 16)
  const handle = `${baseHandle || '@visiteur'}${Math.floor(Math.random() * 90 + 10)}`
  const avatar = `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(name.trim())}`
  const joinedAt = new Date().toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })

  db.prepare(
    `INSERT INTO users (id, name, handle, email, password_hash, bio, avatar, joined_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    name.trim(),
    handle,
    normalized,
    hashPassword(password),
    'Passionné d’art et de découvertes culturelles.',
    avatar,
    joinedAt
  )

  const user = db
    .prepare('SELECT id, name, handle, email, bio, avatar, role, joined_at AS joinedAt FROM users WHERE id = ?')
    .get(id)
  const token = signToken({ userId: id })
  res.status(201).json({ user, token })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}
  const normalized = String(email || '').trim().toLowerCase()
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalized)
  if (!row || !verifyPassword(String(password || ''), row.password_hash)) {
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' })
  }
  const user = {
    id: row.id,
    name: row.name,
    handle: row.handle,
    email: row.email,
    bio: row.bio,
    avatar: row.avatar,
    role: row.role,
    joinedAt: row.joined_at,
  }
  const token = signToken({ userId: row.id })
  res.json({ user, token })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: { ...req.user, joinedAt: req.user.joined_at },
  })
})

// --- Upload image ---
app.post('/api/upload', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Aucun fichier image reçu.' })
  }
  res.status(201).json({
    url: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`,
  })
})

// --- Publications ---
app.get('/api/publications', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM publications ORDER BY created_at DESC')
    .all()
  const likesStmt = db.prepare('SELECT user_id FROM likes WHERE publication_id = ?')
  const items = rows.map((r) => ({
    id: r.id,
    ownerId: r.owner_id,
    title: r.title,
    author: r.author,
    theme: r.theme,
    year: r.year,
    medium: r.medium,
    dimensions: r.dimensions,
    location: r.location,
    description: r.description,
    historicalContext: r.historical_context,
    artisticAnalysis: r.artistic_analysis,
    provenance: r.provenance,
    license: r.license,
    image: r.image_url,
    shares: r.shares,
    createdAt: r.created_at,
    likesBy: likesStmt.all(r.id).map((l) => l.user_id),
  }))
  res.json({ items })
})

app.post('/api/publications', requireAuth, (req, res) => {
  const { title, theme, year, medium, location, description, image } = req.body || {}
  if (!title?.trim() || !image?.trim()) {
    return res.status(400).json({ error: 'Titre et image requis.' })
  }
  const id = `pub-${crypto.randomUUID()}`
  const createdAt = new Date().toISOString().slice(0, 10)
  db.prepare(
    `INSERT INTO publications (id, owner_id, title, author, theme, year, medium, dimensions, location, description, image_url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    req.user.id,
    title.trim(),
    req.user.name,
    theme || 'Moderne',
    year || String(new Date().getFullYear()),
    medium || 'Technique mixte',
    'Format galerie',
    location || 'Collection personnelle',
    description || '',
    image.trim(),
    createdAt
  )
  res.status(201).json({ id, createdAt })
})

app.delete('/api/publications/:id', requireAuth, (req, res) => {
  const result = db
    .prepare('DELETE FROM publications WHERE id = ? AND owner_id = ?')
    .run(req.params.id, req.user.id)
  if (!result.changes) {
    return res.status(404).json({ error: 'Publication introuvable ou non autorisée.' })
  }
  res.json({ deleted: true })
})

// --- Likes & Favoris ---
app.post('/api/publications/:id/like', requireAuth, (req, res) => {
  const pubId = req.params.id
  const exists = db
    .prepare('SELECT 1 FROM likes WHERE user_id = ? AND publication_id = ?')
    .get(req.user.id, pubId)
  if (exists) {
    db.prepare('DELETE FROM likes WHERE user_id = ? AND publication_id = ?').run(
      req.user.id,
      pubId
    )
    return res.json({ liked: false })
  }
  db.prepare(
    'INSERT INTO likes (user_id, publication_id, created_at) VALUES (?, ?, ?)'
  ).run(req.user.id, pubId, new Date().toISOString())
  res.json({ liked: true })
})

app.post('/api/publications/:id/favorite', requireAuth, (req, res) => {
  const pubId = req.params.id
  const exists = db
    .prepare('SELECT 1 FROM favorites WHERE user_id = ? AND publication_id = ?')
    .get(req.user.id, pubId)
  if (exists) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND publication_id = ?').run(
      req.user.id,
      pubId
    )
    return res.json({ saved: false })
  }
  db.prepare(
    'INSERT INTO favorites (user_id, publication_id, created_at) VALUES (?, ?, ?)'
  ).run(req.user.id, pubId, new Date().toISOString())
  res.json({ saved: true })
})

// --- Commentaires & Signalements ---
app.get('/api/publications/:id/comments', (req, res) => {
  const items = db
    .prepare('SELECT * FROM comments WHERE publication_id = ? ORDER BY created_at DESC')
    .all(req.params.id)
  res.json({ items })
})

app.post('/api/publications/:id/comments', requireAuth, (req, res) => {
  const body = String(req.body?.body || '').trim()
  if (!body || body.length > 600) {
    return res.status(400).json({ error: 'Commentaire invalide (1 à 600 caractères).' })
  }
  const id = `cmt-${crypto.randomUUID()}`
  const createdAt = new Date().toISOString()
  db.prepare(
    'INSERT INTO comments (id, publication_id, user_id, author_name, body, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, req.params.id, req.user.id, req.user.name, body, createdAt)
  res.status(201).json({
    comment: { id, publicationId: req.params.id, authorName: req.user.name, body, createdAt },
  })
})

app.post('/api/reports', (req, res) => {
  const session = readToken(req)
  const { targetType, targetId, reason } = req.body || {}
  if (!targetType || !targetId || !reason?.trim()) {
    return res.status(400).json({ error: 'Informations de signalement incomplètes.' })
  }
  db.prepare(
    'INSERT INTO reports (id, target_type, target_id, reporter_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    `rep-${crypto.randomUUID()}`,
    String(targetType),
    String(targetId),
    session?.userId || null,
    reason.trim().slice(0, 400),
    new Date().toISOString()
  )
  res.status(201).json({ received: true })
})

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || 'Erreur serveur.' })
})

app.listen(PORT, () => {
  console.log(`Museum SQLite API démarrée sur http://localhost:${PORT}`)
})
