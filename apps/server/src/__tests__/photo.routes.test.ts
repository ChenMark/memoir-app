import request from 'supertest'
import express, { Express } from 'express'
import memoirRoutes from '../routes/memoir.routes'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()
let app: Express

beforeAll(async () => {
  // 清理测试数据
  await prisma.photo.deleteMany()
  await prisma.memoir.deleteMany()
  await prisma.user.deleteMany()
})

beforeEach(() => {
  app = express()
  app.use(express.json())
  app.use('/api/memoirs', memoirRoutes)
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Photo API', () => {
  let testUser: any
  let testMemoir: any

  beforeEach(async () => {
    // 创建测试用户
    testUser = await prisma.user.create({
      data: {
        email: 'photo-test@example.com',
        name: 'Photo Test User',
        passwordHash: 'hash'
      }
    })

    // 创建测试回忆录
    testMemoir = await prisma.memoir.create({
      data: {
        title: 'Test Memoir for Photos',
        content: 'Content',
        userId: testUser.id
      }
    })
  })

  afterEach(async () => {
    // 清理上传的文件
    const uploadDir = path.join(__dirname, '../../uploads')
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir)
      for (const file of files) {
        fs.unlinkSync(path.join(uploadDir, file))
      }
    }

    await prisma.photo.deleteMany()
    await prisma.memoir.deleteMany()
    await prisma.user.deleteMany()
  })

  it('POST /api/memoirs/:id/photos - 上传照片（无文件）', async () => {
    const response = await request(app)
      .post(`/api/memoirs/${testMemoir.id}/photos`)
      .expect(400)

    expect(response.body.error).toBe('No photo file provided')
  })

  it('GET /api/memoirs/:id/photos - 获取照片列表（空）', async () => {
    const response = await request(app)
      .get(`/api/memoirs/${testMemoir.id}/photos`)
      .expect(200)

    expect(response.body.photos).toEqual([])
  })

  it('DELETE /api/memoirs/:memoirId/photos/:photoId - 删除不存在的照片', async () => {
    const response = await request(app)
      .delete(`/api/memoirs/${testMemoir.id}/photos/non-existing-id`)
      .expect(404)

    expect(response.body.error).toBe('Photo not found')
  })

  it('POST /api/memoirs/:id/photos - 上传照片（模拟）', async () => {
    // 注意：这个测试需要真实的文件上传，这里只测试路由是否存在
    // 完整的文件上传测试需要更复杂的设置
    const response = await request(app)
      .post(`/api/memoirs/${testMemoir.id}/photos`)
      .expect(400) // 因为没有文件

    expect(response.body.error).toBe('No photo file provided')
  })
})
