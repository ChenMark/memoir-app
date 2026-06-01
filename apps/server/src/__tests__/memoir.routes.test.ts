import request from 'supertest'
import express, { Express, Request, Response, NextFunction } from 'express'
import memoirRoutes from '../../src/routes/memoir.routes'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
let testUserId: string
let testMemoirId: string

describe('Memoir API', () => {
  // 测试前设置：创建测试用户
  beforeAll(async () => {
    // 清理旧测试数据
    await prisma.memoir.deleteMany()
    await prisma.user.deleteMany()
    
    // 创建测试用户
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: '测试用户',
        passwordHash: 'mock-hash'
      }
    })
    testUserId = user.id
  })

  // 测试后清理
  afterAll(async () => {
    await prisma.memoir.deleteMany()
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  let app: Express

  beforeEach(() => {
    app = express()
    app.use(express.json())
    
    // Mock认证中间件 - 设置req.user
    app.use((req: Request, res: Response, next: NextFunction) => {
      (req as any).user = { userId: testUserId, id: testUserId }
      next()
    })
    
    app.use('/api/memoirs', memoirRoutes)
  })

  test('GET /api/memoirs - 获取回忆录列表（空）', async () => {
    const response = await request(app)
      .get('/api/memoirs')
      .expect(200)
    
    expect(response.body).toHaveProperty('memoirs')
    expect(Array.isArray(response.body.memoirs)).toBe(true)
  })

  test('POST /api/memoirs - 创建回忆录', async () => {
    const newMemoir = {
      title: '测试回忆录',
      content: '这是测试内容'
    }
    
    const response = await request(app)
      .post('/api/memoirs')
      .send(newMemoir)
      .expect(201)
    
    expect(response.body).toHaveProperty('id')
    expect(response.body.title).toBe('测试回忆录')
    expect(response.body.content).toBe('这是测试内容')
    
    testMemoirId = response.body.id
  })

  test('GET /api/memoirs/:id - 获取单个回忆录', async () => {
    // 先创建一个回忆录
    const memoir = await prisma.memoir.create({
      data: {
        title: '用于获取的回忆录',
        content: '内容',
        userId: testUserId
      }
    })
    
    const response = await request(app)
      .get(`/api/memoirs/${memoir.id}`)
      .expect(200)
    
    expect(response.body).toHaveProperty('id', memoir.id)
    expect(response.body.title).toBe('用于获取的回忆录')
  })

  test('PUT /api/memoirs/:id - 更新回忆录', async () => {
    // 先创建一个回忆录
    const memoir = await prisma.memoir.create({
      data: {
        title: '原始标题',
        content: '原始内容',
        userId: testUserId
      }
    })
    
    const updatedMemoir = {
      title: '更新后的标题',
      content: '更新后的内容'
    }
    
    const response = await request(app)
      .put(`/api/memoirs/${memoir.id}`)
      .send(updatedMemoir)
      .expect(200)
    
    expect(response.body.title).toBe('更新后的标题')
    expect(response.body.content).toBe('更新后的内容')
  })

  test('DELETE /api/memoirs/:id - 删除回忆录', async () => {
    // 先创建一个回忆录
    const memoir = await prisma.memoir.create({
      data: {
        title: '待删除的回忆录',
        content: '内容',
        userId: testUserId
      }
    })
    
    await request(app)
      .delete(`/api/memoirs/${memoir.id}`)
      .expect(204)
    
    // 验证已删除
    const deleted = await prisma.memoir.findUnique({
      where: { id: memoir.id }
    })
    expect(deleted).toBeNull()
  })
})
