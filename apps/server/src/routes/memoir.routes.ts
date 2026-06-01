import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { uploadMiddleware } from '../middleware/upload.middleware'
import { storageService } from '../services/storage.service'
import { encryptionService } from '../services/encryption.service'

const router = Router()
const prisma = new PrismaClient()

// 辅助函数：解密回忆录内容（兼容未加密数据）
const decryptMemoir = (memoir: any) => {
  try {
    return {
      ...memoir,
      content: encryptionService.decrypt(memoir.content)
    }
  } catch (error) {
    // 如果解密失败，假定是明文（向后兼容）
    return memoir
  }
}

// Get all memoirs
router.get('/', async (req: Request, res: Response) => {
  try {
    const memoirs = await prisma.memoir.findMany({
      orderBy: { createdAt: 'desc' },
      include: { photos: true }
    })
    
    // 解密所有回忆录内容
    const decryptedMemoirs = memoirs.map(decryptMemoir)
    
    res.json({ memoirs: decryptedMemoirs })
  } catch (error) {
    console.error('Error fetching memoirs:', error)
    res.status(500).json({ error: 'Failed to fetch memoirs' })
  }
})

// Get memoir by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const memoir = await prisma.memoir.findUnique({
      where: { id },
      include: { photos: true }
    })
    
    if (!memoir) {
      return res.status(404).json({ error: 'Memoir not found' })
    }
    
    // 解密内容
    const decryptedMemoir = decryptMemoir(memoir)
    
    res.json(decryptedMemoir)
  } catch (error) {
    console.error('Error fetching memoir:', error)
    res.status(500).json({ error: 'Failed to fetch memoir' })
  }
})

// Create memoir
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body
    const userId = (req as any).user?.userId || (req as any).user?.id
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' })
    }
    
    // 加密内容
    const encryptedContent = encryptionService.encrypt(content)
    
    const memoir = await prisma.memoir.create({
      data: {
        title,
        content: encryptedContent,
        userId
      }
    })
    
    // 返回解密后的内容（便于客户端显示）
    const decryptedMemoir = decryptMemoir(memoir)
    res.status(201).json(decryptedMemoir)
  } catch (error) {
    console.error('Error creating memoir:', error)
    res.status(500).json({ error: 'Failed to create memoir' })
  }
})

// Update memoir
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { title, content } = req.body
    
    // 加密内容
    const encryptedContent = encryptionService.encrypt(content)
    
    const memoir = await prisma.memoir.update({
      where: { id },
      data: { title, content: encryptedContent }
    })
    
    // 返回解密后的内容
    const decryptedMemoir = decryptMemoir(memoir)
    res.json(decryptedMemoir)
  } catch (error: any) {
    console.error('Error updating memoir:', error)
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Memoir not found' })
    }
    res.status(500).json({ error: 'Failed to update memoir' })
  }
})

// Delete memoir
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    
    // 先删除关联的照片文件
    const photos = await prisma.photo.findMany({
      where: { memoirId: id }
    })
    
    for (const photo of photos) {
      await storageService.deleteFile(photo.url)
    }
    
    await prisma.memoir.delete({
      where: { id }
    })
    
    res.status(204).send()
  } catch (error: any) {
    console.error('Error deleting memoir:', error)
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Memoir not found' })
    }
    res.status(500).json({ error: 'Failed to delete memoir' })
  }
})

// Upload photo to memoir
router.post('/:id/photos', uploadMiddleware.single('photo'), async (req: Request, res: Response) => {
  try {
    const { id: memoirId } = req.params
    
    // 验证回忆录存在
    const memoir = await prisma.memoir.findUnique({
      where: { id: memoirId }
    })
    
    if (!memoir) {
      return res.status(404).json({ error: 'Memoir not found' })
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'No photo file provided' })
    }
    
    // 上传文件到存储
    const fileUrl = await storageService.uploadFile(req.file)
    
    // 创建照片记录
    const photo = await prisma.photo.create({
      data: {
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        memoirId
      }
    })
    
    res.status(201).json(photo)
  } catch (error: any) {
    console.error('Error uploading photo:', error)
    if (error.message.includes('仅支持图片格式')) {
      return res.status(400).json({ error: error.message })
    }
    res.status(500).json({ error: 'Failed to upload photo' })
  }
})

// Get photos of memoir
router.get('/:id/photos', async (req: Request, res: Response) => {
  try {
    const { id: memoirId } = req.params
    
    const photos = await prisma.photo.findMany({
      where: { memoirId }
    })
    
    res.json({ photos })
  } catch (error) {
    console.error('Error fetching photos:', error)
    res.status(500).json({ error: 'Failed to fetch photos' })
  }
})

// Delete photo
router.delete('/:memoirId/photos/:photoId', async (req: Request, res: Response) => {
  try {
    const { photoId } = req.params
    
    // 获取照片信息
    const photo = await prisma.photo.findUnique({
      where: { id: photoId }
    })
    
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' })
    }
    
    // 删除存储中的文件
    await storageService.deleteFile(photo.url)
    
    // 删除数据库记录
    await prisma.photo.delete({
      where: { id: photoId }
    })
    
    res.status(204).send()
  } catch (error: any) {
    console.error('Error deleting photo:', error)
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Photo not found' })
    }
    res.status(500).json({ error: 'Failed to delete photo' })
  }
})

export default router
