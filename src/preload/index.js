import { contextBridge, ipcRenderer } from 'electron'

// 为渲染进程暴露安全的API
const electronAPI = {
  // 数字人模型API
  f2fModel: {
    getAll: () => ipcRenderer.invoke('f2f-model:get-all'),
    getById: (id) => ipcRenderer.invoke('f2f-model:get-by-id', id),
    create: (data) => ipcRenderer.invoke('f2f-model:create', data),
    update: (data) => ipcRenderer.invoke('f2f-model:update', data),
    delete: (id) => ipcRenderer.invoke('f2f-model:delete', id),
    count: () => ipcRenderer.invoke('f2f-model:count')
  },

  // 视频项目API
  video: {
    getAll: () => ipcRenderer.invoke('video:get-all'),
    getById: (id) => ipcRenderer.invoke('video:get-by-id', id),
    create: (data) => ipcRenderer.invoke('video:create', data),
    update: (data) => ipcRenderer.invoke('video:update', data),
    updateStatus: (id, status, message) => ipcRenderer.invoke('video:update-status', id, status, message),
    delete: (id) => ipcRenderer.invoke('video:delete', id),
    getByStatus: (status) => ipcRenderer.invoke('video:get-by-status', status)
  },

  // 用户认证API
  user: {
    getProfile: () => ipcRenderer.invoke('user:get-profile'),
    saveProfile: (userInfo) => ipcRenderer.invoke('user:save-profile', userInfo),
    updateToken: (email, token) => ipcRenderer.invoke('user:update-token', email, token),
    updateSubscription: (email, plan, endDate) => ipcRenderer.invoke('user:update-subscription', email, plan, endDate),
    logout: () => ipcRenderer.invoke('user:logout'),
    logUsage: (serviceType) => ipcRenderer.invoke('user:log-usage', serviceType),
    getTodayUsage: (serviceType) => ipcRenderer.invoke('user:get-today-usage', serviceType),
    getUsageHistory: (serviceType, limit) => ipcRenderer.invoke('user:get-usage-history', serviceType, limit)
  },

  // 系统API
  system: {
    getAppVersion: () => ipcRenderer.invoke('system:get-app-version'),
    getUserDataPath: () => ipcRenderer.invoke('system:get-user-data-path')
  },

  // 窗口控制API
  app: {
    minimize: () => ipcRenderer.invoke('app.minimize'),
    maximize: () => ipcRenderer.invoke('app.maximize'),
    close: () => ipcRenderer.invoke('app.close'),
    isMaximized: () => ipcRenderer.invoke('app.isMaximized')
  },

  // 事件监听
  on: (channel, callback) => {
    const validChannels = [
      'video:progress',
      'video:completed',
      'video:failed',
      'user:subscription-updated'
    ]
    
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, callback)
    }
  },

  // 移除事件监听
  off: (channel, callback) => {
    ipcRenderer.removeListener(channel, callback)
  }
}

// 将API暴露给渲染进程
contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// 暴露一些有用的工具函数
contextBridge.exposeInMainWorld('electronUtils', {
  // 平台信息
  platform: process.platform,
  
  // 版本信息
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
})
