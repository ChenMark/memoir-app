# OSS配置指南

## 概述
项目支持本地存储和阿里云OSS存储。当前使用本地存储（开发模式），生产环境建议切换到OSS。

## 配置步骤

### 1. 安装OSS依赖
```bash
cd apps/server
npm install ali-oss
```

### 2. 配置环境变量
编辑 `apps/server/.env`：
```env
# 存储类型：local 或 oss
STORAGE_TYPE=oss

# OSS配置
OSS_ACCESS_KEY_ID=your_access_key_id
OSS_ACCESS_KEY_SECRET=your_access_key_secret
OSS_BUCKET=your_bucket_name
OSS_REGION=oss-cn-hangzhou

# 本地存储URL（OSS模式下不使用）
LOCAL_STORAGE_URL=http://localhost:3002/uploads
```

### 3. 实现OSS上传
编辑 `apps/server/src/services/storage.service.ts`，取消注释OSS上传逻辑：

```typescript
import OSS from 'ali-oss'

private async uploadToOSS(file: any): Promise<string> {
  const client = new OSS({
    accessKeyId: process.env.OSS_ACCESS_KEY_ID!,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET!,
    bucket: process.env.OSS_BUCKET!,
    region: process.env.OSS_REGION!,
  })

  const result = await client.put(`memoir-photos/${file.filename}`, file.path)
  return result.url
}

private async deleteFromOSS(fileUrl: string): Promise<void> {
  const client = new OSS({
    accessKeyId: process.env.OSS_ACCESS_KEY_ID!,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET!,
    bucket: process.env.OSS_BUCKET!,
    region: process.env.OSS_REGION!,
  })

  const filename = fileUrl.split('/').pop()
  await client.delete(`memoir-photos/${filename}`)
}
```

### 4. 重启服务器
```bash
npm run dev
```

## 存储对比

| 特性 | 本地存储 | OSS存储 |
|------|----------|---------|
| 成本 | 免费 | 按量付费 |
| 扩展性 | 有限 | 无限扩展 |
| 可靠性 | 单点故障 | 99.999999999% |
| CDN加速 | 需配置 | 原生支持 |
| 适用场景 | 开发/测试 | 生产环境 |

## 安全建议
1. 使用RAM子账号，仅授予必要权限
2. 定期轮换AccessKey
3. 启用OSS日志审计
4. 配置Bucket Policy限制访问

## 故障排查
- **上传失败**：检查网络、Bucket权限、Region配置
- **删除失败**：检查文件是否存在、权限是否正确
- **URL无法访问**：检查Bucket是否为公共读或配置签名URL
