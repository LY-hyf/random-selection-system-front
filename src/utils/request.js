import axios from 'axios'
import { Message } from 'element-ui'
import router from '@/router'
import store from '@/store'
import { getToken } from '@/utils/auth'

const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API || '/api',
  timeout: 480000
})

service.interceptors.request.use(
  config => {
    if (store.getters.token) {
      config.headers['Authorization'] = 'Bearer ' + getToken()
    }
    return config
  },
  error => {
    console.log(error)
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  response => {
    const res = response.data

    // 文件下载（blob）响应直接返回，不做业务状态码判断
    if (res instanceof Blob) {
      return res
    }

    // 后端统一成功状态码为 1（兼容 200）
    if (res.code === 200 || res.code === 1) {
      return res
    }

    // 业务错误（含「无权限访问该功能」等）：统一弹提示，并 reject 交给调用处兜底
    Message.error(res.msg || '操作失败')
    return Promise.reject(res.msg)
  },
  error => {
    // HTTP 错误（非 2xx，如 401/403/500）
    const status = error.response && error.response.status
    if (status === 401) {
      Message.error('登录已过期，请重新登录')
      router.replace('/login')
    } else if (status === 403) {
      Message.error('无权限访问该功能')
    } else {
      Message.error('网络异常，请稍后重试')
    }
    return Promise.reject(error)
  }
)

export default service