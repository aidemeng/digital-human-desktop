import { getDatabase } from '../database/index.js'

// 数字人模型数据访问层
export function selectAll() {
  const db = getDatabase()
  const stmt = db.prepare('SELECT * FROM f2f_model ORDER BY created_at DESC')
  return stmt.all()
}

export function selectByID(id) {
  const db = getDatabase()
  const stmt = db.prepare('SELECT * FROM f2f_model WHERE id = ?')
  return stmt.get(id)
}

export function insert(data) {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO f2f_model (name, video_path, audio_path, voice_id, created_at)
    VALUES (?, ?, ?, ?, ?)
  `)
  
  const result = stmt.run(
    data.name,
    data.video_path,
    data.audio_path,
    data.voice_id,
    data.created_at || Date.now()
  )
  
  return {
    id: result.lastInsertRowid,
    changes: result.changes
  }
}

export function update(data) {
  const db = getDatabase()
  const stmt = db.prepare(`
    UPDATE f2f_model 
    SET name = ?, video_path = ?, audio_path = ?, voice_id = ?
    WHERE id = ?
  `)
  
  const result = stmt.run(
    data.name,
    data.video_path,
    data.audio_path,
    data.voice_id,
    data.id
  )
  
  return {
    changes: result.changes
  }
}

export function deleteByID(id) {
  const db = getDatabase()
  const stmt = db.prepare('DELETE FROM f2f_model WHERE id = ?')
  const result = stmt.run(id)
  
  return {
    changes: result.changes
  }
}

export function selectByName(name) {
  const db = getDatabase()
  const stmt = db.prepare('SELECT * FROM f2f_model WHERE name = ?')
  return stmt.get(name)
}

export function count() {
  const db = getDatabase()
  const stmt = db.prepare('SELECT COUNT(*) as total FROM f2f_model')
  const result = stmt.get()
  return result.total
}
