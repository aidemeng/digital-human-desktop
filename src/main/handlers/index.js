import { ipcMain } from 'electron'
import * as f2fModelDAO from '../dao/f2f_model.js'
import * as videoDAO from '../dao/video.js'
import * as userDAO from '../dao/user.js'

// 注册所有IPC处理器
export function registerHandlers() {
  // 数字人模型相关
  registerF2FModelHandlers()
  
  // 视频项目相关
  registerVideoHandlers()
  
  // 用户认证相关
  registerUserHandlers()
  
  // 系统相关
  registerSystemHandlers()

  // 应用窗口控制相关
  registerAppHandlers()

  console.log('All IPC handlers registered successfully')
}

// 数字人模型处理器
function registerF2FModelHandlers() {
  ipcMain.handle('f2f-model:get-all', async () => {
    try {
      return f2fModelDAO.selectAll()
    } catch (error) {
      console.error('Failed to get all f2f models:', error)
      throw error
    }
  })

  ipcMain.handle('f2f-model:get-by-id', async (event, id) => {
    try {
      return f2fModelDAO.selectByID(id)
    } catch (error) {
      console.error('Failed to get f2f model by id:', error)
      throw error
    }
  })

  ipcMain.handle('f2f-model:create', async (event, data) => {
    try {
      return f2fModelDAO.insert(data)
    } catch (error) {
      console.error('Failed to create f2f model:', error)
      throw error
    }
  })

  ipcMain.handle('f2f-model:update', async (event, data) => {
    try {
      return f2fModelDAO.update(data)
    } catch (error) {
      console.error('Failed to update f2f model:', error)
      throw error
    }
  })

  ipcMain.handle('f2f-model:delete', async (event, id) => {
    try {
      return f2fModelDAO.deleteByID(id)
    } catch (error) {
      console.error('Failed to delete f2f model:', error)
      throw error
    }
  })

  ipcMain.handle('f2f-model:count', async () => {
    try {
      return f2fModelDAO.count()
    } catch (error) {
      console.error('Failed to count f2f models:', error)
      throw error
    }
  })
}

// 视频项目处理器
function registerVideoHandlers() {
  ipcMain.handle('video:get-all', async () => {
    try {
      return videoDAO.selectAll()
    } catch (error) {
      console.error('Failed to get all videos:', error)
      throw error
    }
  })

  ipcMain.handle('video:get-by-id', async (event, id) => {
    try {
      return videoDAO.selectByID(id)
    } catch (error) {
      console.error('Failed to get video by id:', error)
      throw error
    }
  })

  ipcMain.handle('video:create', async (event, data) => {
    try {
      return videoDAO.insert(data)
    } catch (error) {
      console.error('Failed to create video:', error)
      throw error
    }
  })

  ipcMain.handle('video:update', async (event, data) => {
    try {
      return videoDAO.update(data)
    } catch (error) {
      console.error('Failed to update video:', error)
      throw error
    }
  })

  ipcMain.handle('video:update-status', async (event, id, status, message) => {
    try {
      return videoDAO.updateStatus(id, status, message)
    } catch (error) {
      console.error('Failed to update video status:', error)
      throw error
    }
  })

  ipcMain.handle('video:delete', async (event, id) => {
    try {
      return videoDAO.deleteByID(id)
    } catch (error) {
      console.error('Failed to delete video:', error)
      throw error
    }
  })

  ipcMain.handle('video:get-by-status', async (event, status) => {
    try {
      return videoDAO.selectByStatus(status)
    } catch (error) {
      console.error('Failed to get videos by status:', error)
      throw error
    }
  })
}

// 用户认证处理器
function registerUserHandlers() {
  ipcMain.handle('user:get-profile', async () => {
    try {
      return userDAO.getUserProfile()
    } catch (error) {
      console.error('Failed to get user profile:', error)
      throw error
    }
  })

  ipcMain.handle('user:save-profile', async (event, userInfo) => {
    try {
      return userDAO.saveUserProfile(userInfo)
    } catch (error) {
      console.error('Failed to save user profile:', error)
      throw error
    }
  })

  ipcMain.handle('user:update-token', async (event, email, token) => {
    try {
      return userDAO.updateAuthToken(email, token)
    } catch (error) {
      console.error('Failed to update auth token:', error)
      throw error
    }
  })

  ipcMain.handle('user:update-subscription', async (event, email, plan, endDate) => {
    try {
      return userDAO.updateSubscription(email, plan, endDate)
    } catch (error) {
      console.error('Failed to update subscription:', error)
      throw error
    }
  })

  ipcMain.handle('user:logout', async () => {
    try {
      return userDAO.clearUserProfile()
    } catch (error) {
      console.error('Failed to logout user:', error)
      throw error
    }
  })

  ipcMain.handle('user:log-usage', async (event, serviceType) => {
    try {
      return userDAO.logUsage(serviceType)
    } catch (error) {
      console.error('Failed to log usage:', error)
      throw error
    }
  })

  ipcMain.handle('user:get-today-usage', async (event, serviceType) => {
    try {
      return userDAO.getTodayUsage(serviceType)
    } catch (error) {
      console.error('Failed to get today usage:', error)
      throw error
    }
  })

  ipcMain.handle('user:get-usage-history', async (event, serviceType, limit) => {
    try {
      return userDAO.getUsageHistory(serviceType, limit)
    } catch (error) {
      console.error('Failed to get usage history:', error)
      throw error
    }
  })
}

// 系统处理器
function registerSystemHandlers() {
  ipcMain.handle('system:get-app-version', async () => {
    try {
      const { app } = await import('electron')
      return app.getVersion()
    } catch (error) {
      console.error('Failed to get app version:', error)
      throw error
    }
  })

  ipcMain.handle('system:get-user-data-path', async () => {
    try {
      const { app } = await import('electron')
      return app.getPath('userData')
    } catch (error) {
      console.error('Failed to get user data path:', error)
      throw error
    }
  })

  // 窗口状态检查
  ipcMain.handle('win:is-maximized', async (event) => {
    try {
      const { BrowserWindow } = await import('electron')
      const win = BrowserWindow.fromWebContents(event.sender)
      return win ? win.isMaximized() : false
    } catch (error) {
      console.error('Failed to check window maximized state:', error)
      return false
    }
  })
}

// 应用窗口控制处理器
function registerAppHandlers() {
  ipcMain.handle('app.minimize', async (event) => {
    try {
      const { BrowserWindow } = await import('electron')
      const win = BrowserWindow.fromWebContents(event.sender)
      if (win) {
        win.minimize()
      }
    } catch (error) {
      console.error('Failed to minimize window:', error)
    }
  })

  ipcMain.handle('app.maximize', async (event) => {
    try {
      const { BrowserWindow } = await import('electron')
      const win = BrowserWindow.fromWebContents(event.sender)
      if (win) {
        if (win.isMaximized()) {
          win.restore()
        } else {
          win.maximize()
        }
      }
    } catch (error) {
      console.error('Failed to maximize window:', error)
    }
  })

  ipcMain.handle('app.close', async (event) => {
    try {
      const { BrowserWindow } = await import('electron')
      const win = BrowserWindow.fromWebContents(event.sender)
      if (win) {
        win.close()
      }
    } catch (error) {
      console.error('Failed to close window:', error)
    }
  })

  ipcMain.handle('app.isMaximized', async (event) => {
    try {
      const { BrowserWindow } = await import('electron')
      const win = BrowserWindow.fromWebContents(event.sender)
      return win ? win.isMaximized() : false
    } catch (error) {
      console.error('Failed to check window maximized state:', error)
      return false
    }
  })
}
