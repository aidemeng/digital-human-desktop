import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@stores/authStore'
import Layout from '@components/Layout'
import LoginPage from '@pages/LoginPage'
import ProjectsPage from '@pages/ProjectsPage'
import AvatarsPage from '@pages/AvatarsPage'
import SettingsPage from '@pages/SettingsPage'
import LoadingPage from '@pages/LoadingPage'

function App() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore()

  useEffect(() => {
    // 应用启动时检查认证状态
    checkAuth()
  }, [checkAuth])

  // 显示加载页面
  if (isLoading) {
    return <LoadingPage />
  }

  // 未认证时显示登录页面
  if (!isAuthenticated) {
    return <LoginPage />
  }

  // 已认证时显示主应用
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/avatars" element={<AvatarsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
