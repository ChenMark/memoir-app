import crypto from 'crypto'

/**
 * 加密服务 - AES-256-GCM
 * 用于端到端加密回忆录内容
 */
export class EncryptionService {
  private algorithm = 'aes-256-gcm'
  private key: Buffer

  constructor() {
    // 从环境变量获取密钥，必须是32字节
    const envKey = process.env.ENCRYPTION_KEY
    if (envKey && envKey.length === 64) {
      // 64字符的hex字符串 = 32字节
      this.key = Buffer.from(envKey, 'hex')
    } else {
      // 开发模式：生成随机密钥（每次重启会变化）
      console.warn('⚠️  使用临时加密密钥，重启后数据无法解密！请配置 ENCRYPTION_KEY 环境变量')
      this.key = crypto.randomBytes(32)
    }
  }

  /**
   * 加密数据
   * @param text - 明文
   * @returns 加密后的字符串 (iv:encrypted:authTag)
   */
  encrypt(text: string): string {
    const iv = crypto.randomBytes(16) // 16字节IV
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv) as any
    
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    
    const authTag = cipher.getAuthTag()
    
    // 返回格式：iv:encrypted:authTag (都是hex)
    return `${iv.toString('hex')}:${encrypted}:${authTag.toString('hex')}`
  }

  /**
   * 解密数据
   * @param encryptedText - 加密字符串 (iv:encrypted:authTag)
   * @returns 明文
   */
  decrypt(encryptedText: string): string {
    const [ivHex, encrypted, authTagHex] = encryptedText.split(':')
    
    const iv = Buffer.from(ivHex, 'hex')
    const authTag = Buffer.from(authTagHex, 'hex')
    
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv) as any
    decipher.setAuthTag(authTag)
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    
    return decrypted
  }

  /**
   * 生成新的加密密钥（用于初始化）
   * @returns 64字符的hex字符串
   */
  static generateKey(): string {
    return crypto.randomBytes(32).toString('hex')
  }
}

// 导出单例
export const encryptionService = new EncryptionService()
