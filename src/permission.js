import router from './router'
import { getToken } from '@/utils/auth'

// 全局路由守卫：统一做登录态校验，避免登录页手动跳转与守卫内重定向产生重复重定向
router.beforeEach((to, from, next) => {
  const hasToken = getToken()

  if (hasToken) {
    // 已登录：访问登录页则回首页，其余直接放行，不再二次重定向
    if (to.path === '/login') {
      next({ path: '/dashboard', replace: true })
    } else {
      next()
    }
  } else {
    // 未登录：仅放行登录页，其余跳转登录页
    if (to.path === '/login') {
      next()
    } else {
      next({ path: '/login', replace: true })
    }
  }
})
