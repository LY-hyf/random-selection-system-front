import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Index.vue'),
    meta: { title: '登录', public: true }
  },
  {
    path: '/',
    component: () => import('@/layout/Index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '首页大屏', icon: 'el-icon-data-board' }
      },
      {
        path: '/expert/info',
        name: 'ExpertInfo',
        component: () => import('@/views/expert/Info.vue'),
        meta: { title: '专家信息', icon: 'el-icon-user' }
      },
      {
        path: '/expert/add',
        name: 'ExpertAdd',
        component: () => import('@/views/expert/Add.vue'),
        meta: { title: '新增专家', icon: 'el-icon-plus' }
      },
      {
        path: '/expert/import',
        name: 'ExpertImport',
        component: () => import('@/views/expert/Import.vue'),
        meta: { title: '批量导入', icon: 'el-icon-upload2' }
      },
      {
        path: '/system/user',
        name: 'UserManage',
        component: () => import('@/views/system/User.vue'),
        meta: { title: '用户管理', icon: 'el-icon-user-solid' }
      },
      {
        path: '/system/role',
        name: 'RoleManage',
        component: () => import('@/views/system/Role.vue'),
        meta: { title: '角色管理', icon: 'el-icon-s-custom' }
      },
      {
        path: '/system/permission',
        name: 'PermissionManage',
        component: () => import('@/views/system/Permission.vue'),
        meta: { title: '权限管理', icon: 'el-icon-lock' }
      },
      {
        path: '/system/logs',
        name: 'LogsManage',
        component: () => import('@/views/system/Logs.vue'),
        meta: { title: '操作日志', icon: 'el-icon-document' }
      }
    ]
  },
  {
    path: '*',
    redirect: '/'
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

router.beforeEach((to, from, next) => {
  // 仅设置页面标题，token 校验与重定向逻辑统一由 src/permission.js 守卫处理，
  // 避免双守卫重复重定向导致 "Redirected when going from ... via a navigation guard" 报错。
  document.title = to.meta.title ? to.meta.title + ' - 朔州市随机抽取系统' : '朔州市随机抽取系统'
  next()
})

export default router