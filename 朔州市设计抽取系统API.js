// 路由配置
const routes = [
  {
    path: '/login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layout/Index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '首页大屏', icon: 'el-icon-data-board' }
      },
      {
        path: '/expert/info',
        component: () => import('@/views/expert/Info.vue'),
        meta: { title: '专家信息', icon: 'el-icon-user' }
      },
      {
        path: '/expert/add',
        component: () => import('@/views/expert/Add.vue'),
        meta: { title: '新增专家', icon: 'el-icon-plus' }
      },
      {
        path: '/system/user',
        component: () => import('@/views/system/User.vue'),
        meta: { title: '用户管理', icon: 'el-icon-user-solid' }
      },
      {
        path: '/system/role',
        component: () => import('@/views/system/Role.vue'),
        meta: { title: '角色管理', icon: 'el-icon-s-custom' }
      },
      {
        path: '/system/permission',
        component: () => import('@/views/system/Permission.vue'),
        meta: { title: '权限管理', icon: 'el-icon-lock' }
      },
      {
        path: '/system/logs',
        component: () => import('@/views/system/Logs.vue'),
        meta: { title: '操作日志', icon: 'el-icon-document' }
      }
    ]
  }
];