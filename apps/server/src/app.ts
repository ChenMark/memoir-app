import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import memoirRoutes from './routes/memoir.routes'
import authRoutes from './routes/auth.routes'
import { authMiddleware } from './middleware/auth.middleware'
import path from 'path'

const app: Express = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
  next()
})

// Debug endpoint
app.get('/debug/cwd', (req: Request, res: Response) => {
  const uploadsPath = path.join(process.cwd(), 'uploads')
  res.json({ cwd: process.cwd(), uploadsPath, uploadsExists: require('fs').existsSync(uploadsPath) })
})

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/memoirs', authMiddleware, memoirRoutes)

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

export default app
