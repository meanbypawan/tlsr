import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { connectDb } from './db.js'
import { Admin } from './models/Admin.js'
import { Course } from './models/Course.js'
import { Placement } from './models/Placement.js'
import { Batch } from './models/Batch.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'tech-lion-dev-secret'

app.use(
  cors({
    origin: ['https://testing-ic3l.onrender.com', 'http://127.0.0.1:5173'],
    credentials: true,
  }),
)
app.use(express.json())

// Simple admin auth middleware
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' })
  }
  const token = authHeader.slice('Bearer '.length)
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.adminId = payload.id
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await connectDb()
    res.json({ status: 'ok', app: 'Tech-Lion API', db: 'connected' })
  } catch {
    res.status(500).json({ status: 'error', app: 'Tech-Lion API', db: 'error' })
  }
})

// Admin auth routes
app.post('/api/admin/signup', async (req, res) => {
  try {
    await connectDb()
    const { email, password, name } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' })
    }
    const existing = await Admin.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ error: 'Admin already exists' })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const admin = await Admin.create({ email: email.toLowerCase(), passwordHash, name })
    res.status(201).json({ id: admin.id, email: admin.email, name: admin.name })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to sign up admin' })
  }
})

app.post('/api/admin/login', async (req, res) => {
  try {
    await connectDb()
    const { email, password } = req.body
    const admin = await Admin.findOne({ email: email?.toLowerCase() })
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    const ok = await bcrypt.compare(password, admin.passwordHash)
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, {
      expiresIn: '7d',
    })
    res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to login' })
  }
})

// Courses APIs
app.get('/api/courses', async (req, res) => {
  try {
    await connectDb()
    const courses = await Course.find({ isActive: true }).sort({ createdAt: 1 })
    res.json(courses)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch courses' })
  }
})

app.post('/api/courses', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const course = await Course.create(req.body)
    res.status(201).json(course)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to create course' })
  }
})

app.post('/api/courses/bulk', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const items = Array.isArray(req.body) ? req.body : req.body.courses
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Expected array of courses' })
    }
    const created = await Course.insertMany(items)
    res.status(201).json(created)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to create courses in bulk' })
  }
})

app.put('/api/courses/:id', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    })
    if (!course) {
      return res.status(404).json({ error: 'Course not found' })
    }
    res.json(course)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to update course' })
  }
})

app.delete('/api/courses/:id', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const course = await Course.findByIdAndDelete(req.params.id)
    if (!course) {
      return res.status(404).json({ error: 'Course not found' })
    }
    res.json(course)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to delete course' })
  }
})

// Placement APIs
app.get('/api/placements', async (req, res) => {
  try {
    await connectDb()
    const placements = await Placement.find().sort({ createdAt: -1 }).limit(20)
    res.json(placements)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch placements' })
  }
})

app.post('/api/placements', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const placement = await Placement.create(req.body)
    res.status(201).json(placement)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to create placement' })
  }
})

app.post('/api/placements/bulk', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const items = Array.isArray(req.body) ? req.body : req.body.placements
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Expected array of placements' })
    }
    const created = await Placement.insertMany(items)
    res.status(201).json(created)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to create placements in bulk' })
  }
})

app.put('/api/placements/:id', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const placement = await Placement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    })
    if (!placement) {
      return res.status(404).json({ error: 'Placement not found' })
    }
    res.json(placement)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to update placement' })
  }
})

app.delete('/api/placements/:id', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const placement = await Placement.findByIdAndDelete(req.params.id)
    if (!placement) {
      return res.status(404).json({ error: 'Placement not found' })
    }
    res.json(placement)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to delete placement' })
  }
})

// Batch APIs (for new batch updates)
app.get('/api/batches', async (req, res) => {
  try {
    await connectDb()
    const batches = await Batch.find().populate('course').sort({ startDate: -1 })
    res.json(batches)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch batches' })
  }
})

app.post('/api/batches', requireAdmin, async (req, res) => {
  try {
    await connectDb()
    const batch = await Batch.create(req.body)
    res.status(201).json(batch)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ error: 'Failed to create batch' })
  }
})

// Default admin seeding
async function ensureDefaultAdmin() {
  await connectDb()
  const defaultEmail = 'admi@gmail.com'
  const existing = await Admin.findOne({ email: defaultEmail })
  if (!existing) {
    const passwordHash = await bcrypt.hash('12345', 10)
    await Admin.create({
      email: defaultEmail,
      passwordHash,
      name: 'Default Admin',
    })
    // eslint-disable-next-line no-console
    console.log('Default admin created with email admi@gmail.com / 12345')
  }
}

app.listen(PORT, async () => {
  try {
    await ensureDefaultAdmin()
    // eslint-disable-next-line no-console
    console.log(`Tech-Lion API running on http://localhost:${PORT}`)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err)
  }
})

