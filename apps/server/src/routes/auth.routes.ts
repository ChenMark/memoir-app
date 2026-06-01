import { Router, Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jsonwebtoken from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const router = Router()
const prisma = new PrismaClient()

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body
    
    // 验证输入
    if (!email || !password || !name) {
      return res.status(400).json({ error: '邮箱、密码和姓名不能为空' })
    }
    
    // 检查用户是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return res.status(409).json({ error: '邮箱已被注册' })
    }
    
    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10)
    
    // 创建用户
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash
      }
    })
    
    // 生成JWT Token
    const token = jsonwebtoken.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'mock-secret-key',
      { expiresIn: '7d' }
    )
    
    // 返回用户信息（不含密码）
    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      token
    })
  } catch (error) {
    console.error('注册失败:', error)
    res.status(500).json({ error: '注册失败，请稍后重试' })
  }
})

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    
    // 验证输入
    if (!email || !password) {
      return res.status(400).json({ error: '邮箱和密码不能为空' })
    }
    
    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email }
    })
    
    if (!user) {
      return res.status(401).json({ error: '邮箱或密码错误' })
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: '邮箱或密码错误' })
    }
    
    // 生成JWT Token
    const token = jsonwebtoken.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'mock-secret-key',
      { expiresIn: '7d' }
    )
    
    // 返回用户信息（不含密码）
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      token
    })
  } catch (error) {
    console.error('登录失败:', error)
    res.status(500).json({ error: '登录失败，请稍后重试' })
  }
})

// 登出（客户端需删除Token）
router.post('/logout', (req: Request, res: Response) => {
  res.json({ message: '登出成功' })
})

export default router
