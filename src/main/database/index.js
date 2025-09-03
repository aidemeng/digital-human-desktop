import Database from 'better-sqlite3'
import { join } from 'path'
import { app } from 'electron'
import { existsSync, mkdirSync } from 'fs'
import { dbSchemas } from './schemas.js'

let db = null

export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export async function initDatabase() {
  try {
    // 获取数据库路径
    const userDataPath = app.getPath('userData')
    const dbDir = join(userDataPath, 'database')
    
    // 确保目录存在
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true })
    }
    
    const dbPath = join(dbDir, 'digital_human.db')
    
    // 创建数据库连接
    db = new Database(dbPath)
    
    // 启用外键约束
    db.pragma('foreign_keys = ON')
    
    // 设置WAL模式以提高性能
    db.pragma('journal_mode = WAL')
    
    // 初始化数据库表结构
    await initializeSchema()
    
    console.log('Database initialized successfully at:', dbPath)
    return db
  } catch (error) {
    console.error('Failed to initialize database:', error)
    throw error
  }
}

async function initializeSchema() {
  try {
    // 创建版本记录表
    db.exec(`
      CREATE TABLE IF NOT EXISTS schema_versions (
        version INTEGER PRIMARY KEY,
        created_at INTEGER NOT NULL
      )
    `)

    // 获取已创建的版本
    const existingVersions = db.prepare('SELECT version FROM schema_versions ORDER BY version').all()
    const versionSet = new Set(existingVersions.map(v => v.version))

    // 执行未创建的表结构
    for (const schema of dbSchemas) {
      if (!versionSet.has(schema.version)) {
        console.log(`Creating database schema version ${schema.version}...`)

        // 在事务中执行表创建
        const transaction = db.transaction(() => {
          db.exec(schema.script)
          db.prepare('INSERT INTO schema_versions (version, created_at) VALUES (?, ?)').run(
            schema.version,
            Date.now()
          )
        })

        transaction()
        console.log(`Schema version ${schema.version} created successfully`)
      }
    }

    console.log('Database schema initialized successfully')
  } catch (error) {
    console.error('Schema initialization failed:', error)
    throw error
  }
}

export function closeDatabase() {
  if (db) {
    db.close()
    db = null
    console.log('Database connection closed')
  }
}

// 应用退出时关闭数据库
app.on('before-quit', () => {
  closeDatabase()
})
