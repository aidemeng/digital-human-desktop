# 数字人创作桌面应用

基于Electron + React的数字人视频创作工具，支持文案生成、配音合成、数字人视频生成等功能。

## 技术栈

- **主进程**: Electron + Node.js
- **渲染进程**: React 18 + Zustand
- **数据库**: SQLite (better-sqlite3)
- **构建工具**: Electron Vite
- **样式**: CSS3 + Flexbox/Grid

## 项目结构

```
digital-human-desktop/
├── src/
│   ├── main/                 # Electron主进程
│   │   ├── database/         # 数据库相关
│   │   ├── dao/             # 数据访问层
│   │   ├── handlers/        # IPC处理器
│   │   ├── utils/           # 工具函数
│   │   └── index.js         # 主进程入口
│   ├── preload/             # 预加载脚本
│   │   └── index.js
│   └── renderer/            # React前端
│       ├── index.html
│       └── src/
│           ├── components/  # React组件
│           ├── pages/       # 页面组件
│           ├── stores/      # Zustand状态管理
│           ├── utils/       # 前端工具函数
│           ├── App.jsx      # 应用根组件
│           └── main.jsx     # 前端入口
├── package.json
├── electron.vite.config.mjs # 构建配置
└── README.md
```

## 数据库设计

自主设计的数据库表结构，包含以下核心表：

- `f2f_model`: 数字人模型表
- `video`: 视频项目表  
- `voice`: 语音模型表
- `user_auth`: 用户认证表
- `usage_logs`: 使用量统计表

## 开发指南

### 环境要求

- Node.js >= 16
- npm >= 8

### 安装依赖

```bash
cd digital-human-desktop
npm install
```

### 开发模式

```bash
npm run dev
```

这将同时启动：
- Electron主进程 (热重载)
- React开发服务器 (http://localhost:3000)

### 构建应用

```bash
# 构建所有平台
npm run build

# 构建Windows版本
npm run build:win

# 构建macOS版本  
npm run build:mac

# 构建Linux版本
npm run build:linux
```

## API接口

### 主进程 -> 渲染进程 (IPC)

通过`window.electronAPI`访问：

```javascript
// 数字人模型
await window.electronAPI.f2fModel.getAll()
await window.electronAPI.f2fModel.create(data)

// 视频项目
await window.electronAPI.video.getAll()
await window.electronAPI.video.create(data)

// 用户认证
await window.electronAPI.user.getProfile()
await window.electronAPI.user.saveProfile(userInfo)
```

### 状态管理

使用Zustand进行状态管理：

```javascript
import { useAuthStore } from '@stores/authStore'

function MyComponent() {
  const { user, login, logout } = useAuthStore()
  
  // 使用状态和方法
}
```

## 开发计划

### 已完成 ✅
- [x] Electron基础框架搭建
- [x] SQLite数据库初始化  
- [x] IPC通信层设计
- [x] React前端基础结构
- [x] 用户认证状态管理

### 待开发 📋
- [ ] 登录/注册页面
- [ ] 项目管理页面
- [ ] 数字人模板管理
- [ ] 视频生成功能
- [ ] 云端API集成
- [ ] 付费验证机制

## 注意事项

1. **数据安全**: 用户数据完全存储在本地，保护隐私
2. **离线优先**: 项目管理等功能支持离线使用
3. **权限控制**: 基于订阅计划的使用量限制
4. **跨平台**: 支持Windows、macOS、Linux

## 许可证

MIT License
