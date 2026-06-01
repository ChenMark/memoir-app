import path from 'path'
import fs from 'fs'

/**
 * 存储服务 - 支持本地存储和OSS（预留接口）
 */
export class StorageService {
  private storageType: 'local' | 'oss'
  private localBaseUrl: string

  constructor() {
    this.storageType = process.env.STORAGE_TYPE as 'local' | 'oss' || 'local'
    this.localBaseUrl = process.env.LOCAL_STORAGE_URL || 'http://localhost:3002/uploads'
  }

  /**
   * 上传文件
   * @param file - multer文件对象
   * @returns 文件访问URL
   */
  async uploadFile(file: any): Promise<string> {
    if (this.storageType === 'oss') {
      return await this.uploadToOSS(file)
    } else {
      return this.getLocalFileUrl(file.filename)
    }
  }

  /**
   * 本地存储 - 获取文件URL
   */
  private getLocalFileUrl(filename: string): string {
    return `${this.localBaseUrl}/${filename}`
  }

  /**
   * OSS存储 - 上传文件（预留接口）
   */
  private async uploadToOSS(file: any): Promise<string> {
    // TODO: 实现OSS上传
    // 1. 引入 ali-oss 包
    // 2. 配置OSS客户端（accessKeyId, accessKeySecret, bucket, region）
    // 3. 上传文件到OSS
    // 4. 返回OSS URL
    
    throw new Error('OSS上传尚未实现，请先配置OSS客户端')
  }

  /**
   * 删除文件
   */
  async deleteFile(fileUrl: string): Promise<void> {
    if (this.storageType === 'oss') {
      await this.deleteFromOSS(fileUrl)
    } else {
      this.deleteLocalFile(fileUrl)
    }
  }

  /**
   * 本地存储 - 删除文件
   */
  private deleteLocalFile(fileUrl: string): void {
    const filename = path.basename(fileUrl)
    const filepath = path.join(__dirname, '../../uploads', filename)
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath)
    }
  }

  /**
   * OSS存储 - 删除文件（预留接口）
   */
  private async deleteFromOSS(fileUrl: string): Promise<void> {
    // TODO: 实现OSS删除
    throw new Error('OSS删除尚未实现')
  }
}

// 导出单例
export const storageService = new StorageService()
