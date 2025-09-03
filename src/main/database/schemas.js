// 数据库初始化脚本
export const dbSchemas = [
  {
    version: 1,
    description: '创建基础表结构',
    script: `
      -- 数字人模型表
      CREATE TABLE IF NOT EXISTS f2f_model (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        video_path TEXT NOT NULL,
        audio_path TEXT,
        voice_id INTEGER,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
      );

      -- 视频项目表
      CREATE TABLE IF NOT EXISTS video (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_path TEXT,
        model_id INTEGER,
        audio_path TEXT,
        text_content TEXT,
        status TEXT DEFAULT 'draft',
        message TEXT,
        param TEXT,
        code TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000),
        FOREIGN KEY (model_id) REFERENCES f2f_model (id)
      );

      -- 语音模型表
      CREATE TABLE IF NOT EXISTS voice (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        origin_audio_path TEXT NOT NULL,
        lang TEXT DEFAULT 'zh',
        asr_format_audio_url TEXT,
        reference_audio_text TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
      );

      -- 应用配置表
      CREATE TABLE IF NOT EXISTS context (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000),
        updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
      );

      -- 创建索引
      CREATE INDEX IF NOT EXISTS idx_f2f_model_created_at ON f2f_model(created_at);
      CREATE INDEX IF NOT EXISTS idx_video_model_id ON video(model_id);
      CREATE INDEX IF NOT EXISTS idx_video_created_at ON video(created_at);
      CREATE INDEX IF NOT EXISTS idx_voice_created_at ON voice(created_at);
      CREATE INDEX IF NOT EXISTS idx_context_key ON context(key);
    `
  },
  {
    version: 2,
    description: '添加用户认证相关表',
    script: `
      -- 用户认证表
      CREATE TABLE IF NOT EXISTS user_auth (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        username TEXT,
        auth_token TEXT,
        subscription_plan TEXT DEFAULT 'free',
        subscription_end_date INTEGER,
        device_id TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000),
        updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
      );

      -- 使用量统计表
      CREATE TABLE IF NOT EXISTS usage_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_type TEXT NOT NULL,
        usage_date TEXT NOT NULL,
        usage_count INTEGER DEFAULT 1,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
      );

      -- 创建索引
      CREATE INDEX IF NOT EXISTS idx_user_auth_email ON user_auth(email);
      CREATE INDEX IF NOT EXISTS idx_usage_logs_date_type ON usage_logs(usage_date, service_type);
    `
  }
]
