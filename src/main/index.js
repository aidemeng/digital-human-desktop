import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { initDatabase } from './database/index.js'
import { registerHandlers } from './handlers/index.js'
import { createAppDirectories } from './utils/file.js'

class DigitalHumanApp {
  constructor() {
    this.mainWindow = null
    this.isReady = false
  }

  async initialize() {
    try {
      // 创建应用目录
      await createAppDirectories()
      
      // 初始化数据库
      await initDatabase()
      
      // 注册IPC处理器
      registerHandlers()
      
      this.isReady = true
      console.log('Digital Human App initialized successfully')
    } catch (error) {
      console.error('Failed to initialize app:', error)
      app.quit()
    }
  }

  createWindow() {
    // 创建主窗口
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 1000,
      minHeight: 600,
      show: false,
      autoHideMenuBar: true,
      titleBarStyle: 'default',
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        sandbox: false,
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true
      }
    })

    this.mainWindow.on('ready-to-show', () => {
      this.mainWindow.show()
    })

    this.mainWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url)
      return { action: 'deny' }
    })

    // 加载应用
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      this.mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }
  }

  setupAppEvents() {
    // 当所有窗口关闭时退出应用 (Windows & Linux)
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit()
      }
    })

    // macOS 重新激活应用
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow()
      }
    })

    // 应用准备就绪
    app.whenReady().then(async () => {
      // 设置应用用户模型ID (Windows)
      electronApp.setAppUserModelId('com.yourcompany.digitalhuman')

      // 开发环境下的默认快捷键
      app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
      })

      await this.initialize()
      this.createWindow()
    })
  }
}

// 创建应用实例并启动
const digitalHumanApp = new DigitalHumanApp()
digitalHumanApp.setupAppEvents()

// 安全性：防止新窗口创建
app.on('web-contents-created', (_, contents) => {
  contents.on('new-window', (navigationEvent) => {
    navigationEvent.preventDefault()
  })
})
