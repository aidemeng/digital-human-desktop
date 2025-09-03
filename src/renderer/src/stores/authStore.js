import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

const useAuthStore = create(
  devtools(
    (set, get) => ({
      // 状态
      user: null,
      isAuthenticated: false,
      isLoading: true,
      subscription: {
        plan: 'free',
        endDate: null,
        usageLeft: {
          script: 0,
          voice: 0,
          video: 0
        }
      },

      // 动作
      checkAuth: async () => {
        try {
          set({ isLoading: true })
          
          const userProfile = await window.electronAPI.user.getProfile()
          
          if (userProfile && userProfile.auth_token) {
            set({
              user: userProfile,
              isAuthenticated: true,
              subscription: {
                plan: userProfile.subscription_plan || 'free',
                endDate: userProfile.subscription_end_date,
                usageLeft: await get().calculateUsageLeft(userProfile.subscription_plan)
              }
            })
          } else {
            set({
              user: null,
              isAuthenticated: false,
              subscription: {
                plan: 'free',
                endDate: null,
                usageLeft: { script: 0, voice: 0, video: 0 }
              }
            })
          }
        } catch (error) {
          console.error('Check auth failed:', error)
          set({
            user: null,
            isAuthenticated: false
          })
        } finally {
          set({ isLoading: false })
        }
      },

      login: async (credentials) => {
        try {
          // 这里应该调用云端API进行登录
          // 暂时模拟登录成功
          const mockUser = {
            email: credentials.email,
            username: credentials.email.split('@')[0],
            auth_token: 'mock_token_' + Date.now(),
            subscription_plan: 'free',
            subscription_end_date: null,
            device_id: 'device_' + Date.now()
          }

          // 保存用户信息到本地数据库
          await window.electronAPI.user.saveProfile(mockUser)

          set({
            user: mockUser,
            isAuthenticated: true,
            subscription: {
              plan: mockUser.subscription_plan,
              endDate: mockUser.subscription_end_date,
              usageLeft: await get().calculateUsageLeft(mockUser.subscription_plan)
            }
          })

          return { success: true }
        } catch (error) {
          console.error('Login failed:', error)
          return { success: false, error: error.message }
        }
      },

      logout: async () => {
        try {
          await window.electronAPI.user.logout()
          set({
            user: null,
            isAuthenticated: false,
            subscription: {
              plan: 'free',
              endDate: null,
              usageLeft: { script: 0, voice: 0, video: 0 }
            }
          })
        } catch (error) {
          console.error('Logout failed:', error)
        }
      },

      updateSubscription: async (plan, endDate) => {
        try {
          const { user } = get()
          if (user) {
            await window.electronAPI.user.updateSubscription(user.email, plan, endDate)
            
            set({
              subscription: {
                plan,
                endDate,
                usageLeft: await get().calculateUsageLeft(plan)
              }
            })
          }
        } catch (error) {
          console.error('Update subscription failed:', error)
          throw error
        }
      },

      // 计算剩余使用量
      calculateUsageLeft: async (plan) => {
        try {
          const limits = {
            free: { script: 5, voice: 3, video: 1 },
            basic: { script: 100, voice: 50, video: 20 },
            pro: { script: -1, voice: -1, video: -1 } // -1 表示无限
          }

          const planLimits = limits[plan] || limits.free
          const usageLeft = {}

          for (const [service, limit] of Object.entries(planLimits)) {
            if (limit === -1) {
              usageLeft[service] = -1 // 无限
            } else {
              const todayUsage = await window.electronAPI.user.getTodayUsage(service)
              usageLeft[service] = Math.max(0, limit - todayUsage)
            }
          }

          return usageLeft
        } catch (error) {
          console.error('Calculate usage left failed:', error)
          return { script: 0, voice: 0, video: 0 }
        }
      },

      // 检查是否可以使用某个服务
      canUseService: (serviceType) => {
        const { subscription } = get()
        const left = subscription.usageLeft[serviceType]
        return left === -1 || left > 0
      },

      // 记录使用量
      logUsage: async (serviceType) => {
        try {
          await window.electronAPI.user.logUsage(serviceType)
          
          // 更新本地状态
          const { subscription } = get()
          if (subscription.usageLeft[serviceType] > 0) {
            set({
              subscription: {
                ...subscription,
                usageLeft: {
                  ...subscription.usageLeft,
                  [serviceType]: subscription.usageLeft[serviceType] - 1
                }
              }
            })
          }
        } catch (error) {
          console.error('Log usage failed:', error)
        }
      }
    }),
    {
      name: 'auth-store'
    }
  )
)

export { useAuthStore }
