import { getDatabase } from '../database/index.js'

// 视频项目数据访问层
export function selectAll() {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT v.*, m.name as model_name 
    FROM video v 
    LEFT JOIN f2f_model m ON v.model_id = m.id 
    ORDER BY v.created_at DESC
  `)
  return stmt.all()
}

export function selectByID(id) {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT v.*, m.name as model_name 
    FROM video v 
    LEFT JOIN f2f_model m ON v.model_id = m.id 
    WHERE v.id = ?
  `)
  return stmt.get(id)
}

export function insert(data) {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO video (file_path, model_id, audio_path, text_content, status, message, param, code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  
  const result = stmt.run(
    data.file_path,
    data.model_id,
    data.audio_path,
    data.text_content,
    data.status || 'draft',
    data.message,
    data.param,
    data.code,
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
    UPDATE video 
    SET file_path = ?, model_id = ?, audio_path = ?, text_content = ?, 
        status = ?, message = ?, param = ?, code = ?
    WHERE id = ?
  `)
  
  const result = stmt.run(
    data.file_path,
    data.model_id,
    data.audio_path,
    data.text_content,
    data.status,
    data.message,
    data.param,
    data.code,
    data.id
  )
  
  return {
    changes: result.changes
  }
}

export function updateStatus(id, status, message = null) {
  const db = getDatabase()
  const stmt = db.prepare('UPDATE video SET status = ?, message = ? WHERE id = ?')
  const result = stmt.run(status, message, id)
  
  return {
    changes: result.changes
  }
}

export function deleteByID(id) {
  const db = getDatabase()
  const stmt = db.prepare('DELETE FROM video WHERE id = ?')
  const result = stmt.run(id)
  
  return {
    changes: result.changes
  }
}

export function selectByStatus(status) {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT v.*, m.name as model_name 
    FROM video v 
    LEFT JOIN f2f_model m ON v.model_id = m.id 
    WHERE v.status = ? 
    ORDER BY v.created_at DESC
  `)
  return stmt.all(status)
}

export function selectByModelID(modelId) {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT v.*, m.name as model_name 
    FROM video v 
    LEFT JOIN f2f_model m ON v.model_id = m.id 
    WHERE v.model_id = ? 
    ORDER BY v.created_at DESC
  `)
  return stmt.all(modelId)
}

export function count() {
  const db = getDatabase()
  const stmt = db.prepare('SELECT COUNT(*) as total FROM video')
  const result = stmt.get()
  return result.total
}
