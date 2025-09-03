import { getDatabase } from '../database/index.js'

// 用户认证数据访问层
export function saveUserProfile(userInfo) {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO user_auth 
    (email, username, auth_token, subscription_plan, subscription_end_date, device_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  
  const now = Date.now()
  const result = stmt.run(
    userInfo.email,
    userInfo.username,
    userInfo.auth_token,
    userInfo.subscription_plan || 'free',
    userInfo.subscription_end_date,
    userInfo.device_id,
    userInfo.created_at || now,
    now
  )
  
  return {
    id: result.lastInsertRowid,
    changes: result.changes
  }
}

export function getUserProfile() {
  const db = getDatabase()
  const stmt = db.prepare('SELECT * FROM user_auth ORDER BY updated_at DESC LIMIT 1')
  return stmt.get()
}

export function updateAuthToken(email, token) {
  const db = getDatabase()
  const stmt = db.prepare(`
    UPDATE user_auth 
    SET auth_token = ?, updated_at = ? 
    WHERE email = ?
  `)
  
  const result = stmt.run(token, Date.now(), email)
  return {
    changes: result.changes
  }
}

export function updateSubscription(email, plan, endDate) {
  const db = getDatabase()
  const stmt = db.prepare(`
    UPDATE user_auth 
    SET subscription_plan = ?, subscription_end_date = ?, updated_at = ? 
    WHERE email = ?
  `)
  
  const result = stmt.run(plan, endDate, Date.now(), email)
  return {
    changes: result.changes
  }
}

export function clearUserProfile() {
  const db = getDatabase()
  const stmt = db.prepare('DELETE FROM user_auth')
  const result = stmt.run()
  
  return {
    changes: result.changes
  }
}

// 使用量统计DAO
export function logUsage(serviceType, usageDate = null) {
  const db = getDatabase()
  const date = usageDate || new Date().toISOString().split('T')[0] // YYYY-MM-DD
  
  // 检查今日是否已有记录
  const existingStmt = db.prepare(`
    SELECT id, usage_count FROM usage_logs 
    WHERE service_type = ? AND usage_date = ?
  `)
  const existing = existingStmt.get(serviceType, date)
  
  if (existing) {
    // 更新计数
    const updateStmt = db.prepare(`
      UPDATE usage_logs 
      SET usage_count = usage_count + 1 
      WHERE id = ?
    `)
    const result = updateStmt.run(existing.id)
    return {
      id: existing.id,
      changes: result.changes,
      count: existing.usage_count + 1
    }
  } else {
    // 插入新记录
    const insertStmt = db.prepare(`
      INSERT INTO usage_logs (service_type, usage_date, usage_count, created_at)
      VALUES (?, ?, 1, ?)
    `)
    const result = insertStmt.run(serviceType, date, Date.now())
    return {
      id: result.lastInsertRowid,
      changes: result.changes,
      count: 1
    }
  }
}

export function getTodayUsage(serviceType) {
  const db = getDatabase()
  const today = new Date().toISOString().split('T')[0]
  const stmt = db.prepare(`
    SELECT usage_count FROM usage_logs 
    WHERE service_type = ? AND usage_date = ?
  `)
  const result = stmt.get(serviceType, today)
  return result ? result.usage_count : 0
}

export function getMonthlyUsage(serviceType, year, month) {
  const db = getDatabase()
  const monthStr = `${year}-${month.toString().padStart(2, '0')}`
  const stmt = db.prepare(`
    SELECT SUM(usage_count) as total 
    FROM usage_logs 
    WHERE service_type = ? AND usage_date LIKE ?
  `)
  const result = stmt.get(serviceType, `${monthStr}%`)
  return result ? (result.total || 0) : 0
}

export function getUsageHistory(serviceType, limit = 30) {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT usage_date, usage_count 
    FROM usage_logs 
    WHERE service_type = ? 
    ORDER BY usage_date DESC 
    LIMIT ?
  `)
  return stmt.all(serviceType, limit)
}
