import request from 'supertest'
import express from 'express'
import authRoutes from '../../src/routes/auth.routes'
import memoirRoutes from '../../src/routes/memoir.routes'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

describe('Auth API', () => {
  // 测试前清理
  beforeAll(async () => {
    await prisma.memoir.deleteMany()
    await prisma.user.deleteMany()
  })

  // 测试后清理
  afterAll(async () => {
    await prisma.memoir.deleteMany()
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  let app: express.Application
  let authToken: string
  
  beforeEach(() => {
    app = express()
    app.use(express.json())
    app.use('/api/auth', authRoutes)
  })

  // 测试注册
  test('POST /api/auth/register - 注册成功', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'testauth@example.com',
        password: 'Test1234!',
        name: '认证测试用户'
      })
      .expect(201)
    
    expect(response.body).toHaveProperty('user')
    expect(response.body).toHaveProperty('token')
    expect(response.body.user.email).toBe('testauth@example.com')
    expect(response.body.user.name).toBe('认证测试用户')
    expect(response.body.user).not.toHaveProperty('passwordHash')
    
    authToken = response.body.token
  })

  test('POST /api/auth/register - 重复邮箱注册（409）', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'duplicate@example.com',
        password: 'Test1234!',
        name: '用户1'
      })
      .expect(201)
    
    // 尝试用相同邮箱注册
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'duplicate@example.com',
        password: 'Test1234!',
        name: '用户2'
      })
      .expect(409)
    
    expect(response.body.error).toBe('邮箱已被注册')
  })

  test('POST /api/auth/register - 缺少字段（400）', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'incomplete@example.com'
        // 缺少 password 和 name
      })
      .expect(400)
    
    expect(response.body.error).toBe('邮箱、密码和姓名不能为空')
  })

  // 测试登录
  test('POST /api/auth/login - 登录成功', async () => {
    // 先注册一个用户
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'logintest@example.com',
        password: 'LoginTest123!',
        name: '登录测试用户'
      })
    
    // 登录
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'logintest@example.com',
        password: 'LoginTest123!'
      })
      .expect(200)
    
    expect(response.body).toHaveProperty('user')
    expect(response.body).toHaveProperty('token')
    expect(response.body.user.email).toBe('logintest@example.com')
  })

  test('POST /api/auth/login - 错误密码（401）', async () => {
    // 先注册一个用户
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'wrongpass@example.com',
        password: 'CorrectPass123!',
        name: '错误密码测试'
      })
    
    // 用错误密码登录
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'wrongpass@example.com',
        password: 'WrongPass123!'
      })
      .expect(401)
    
    expect(response.body.error).toBe('邮箱或密码错误')
  })

  test('POST /api/auth/login - 不存在的用户（401）', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'SomePass123!'
      })
      .expect(401)
    
    expect(response.body.error).toBe('邮箱或密码错误')
  })
})

describe('Protected Routes', () => {
  let app: express.Application
  let authToken: string
  let testUserId: string
  
  beforeAll(async () => {
    // 创建测试用户并获取token
    const app = express()
    app.use(express.json())
    app.use('/api/auth', authRoutes)
    
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'protected@example.com',
        password: 'Protected123!',
        name: '受保护路由测试'
      })
    
    authToken = response.body.token
    testUserId = response.body.user.id
  })

  beforeEach(() => {
    const { authMiddleware } = require('../../src/middleware/auth.middleware')
    app = express()
    app.use(express.json())
    app.use('/api/memoirs', authMiddleware, memoirRoutes)
  })

  test('GET /api/memoirs - 无Token访问（401）', async () => {
    const response = await request(app)
      .get('/api/memoirs')
      .expect(401)
    
    expect(response.body.error).toBe('未提供认证令牌')
  })

  test('GET /api/memoirs - 有Token访问（200）', async () => {
    const response = await request(app)
      .get('/api/memoirs')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
    
    expect(response.body).toHaveProperty('memoirs')
  })
})
