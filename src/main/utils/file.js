import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

// 应用数据目录配置
export const APP_DIRECTORIES = {
  userData: () => app.getPath('userData'),
  database: () => join(app.getPath('userData'), 'database'),
  projects: () => join(app.getPath('userData'), 'projects'),
  avatars: () => join(app.getPath('userData'), 'avatars'),
  audio: () => join(app.getPath('userData'), 'audio'),
  video: () => join(app.getPath('userData'), 'video'),
  temp: () => join(app.getPath('userData'), 'temp'),
  logs: () => join(app.getPath('userData'), 'logs')
}

// 创建应用所需的目录
export async function createAppDirectories() {
  try {
    const directories = Object.values(APP_DIRECTORIES).map(fn => fn())
    
    for (const dir of directories) {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true })
        console.log(`Created directory: ${dir}`)
      }
    }
    
    console.log('All app directories created successfully')
  } catch (error) {
    console.error('Failed to create app directories:', error)
    throw error
  }
}

// 获取文件扩展名
export function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase()
}

// 检查文件类型
export function isVideoFile(filename) {
  const videoExtensions = ['mp4', 'avi', 'mov', 'mkv', 'wmv', 'flv', 'webm']
  return videoExtensions.includes(getFileExtension(filename))
}

export function isAudioFile(filename) {
  const audioExtensions = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a']
  return audioExtensions.includes(getFileExtension(filename))
}

export function isImageFile(filename) {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
  return imageExtensions.includes(getFileExtension(filename))
}

// 生成唯一文件名
export function generateUniqueFilename(originalName) {
  const timestamp = Date.now()
  const extension = getFileExtension(originalName)
  const nameWithoutExt = originalName.replace(`.${extension}`, '')
  return `${nameWithoutExt}_${timestamp}.${extension}`
}

// 格式化文件大小
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
