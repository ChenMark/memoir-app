import { Request, Response, NextFunction } from 'express'
import jsonwebtoken from 'jsonwebtoken'

export interface AuthRequest extends Request {
  user?: {
    userId: string
    email: string
  }
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // 从Header获取Token
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: '未提供认证令牌' })
    }
    
    const token = authHeader.split(' ')[1]
    
    // 验证Token
    const decoded = jsonwebtoken.verify(
      token,
      process.env.JWT_SECRET || 'mock-secret-key'
    ) as { userId: string; email: string }
    
    // 将用户信息附加到请求对象
    req.user = {
      userId: decoded.userId,
      email: decoded.email
    }
    
    next()
  } catch (error) {
    console.error('认证失败:', error)
    return res.status(401).json({ error: '认证失败，请重新登录' })
  }
}
