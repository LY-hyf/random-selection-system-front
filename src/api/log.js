import request from '@/utils/request'

export function getLogPage(params) {
  return request({
    url: '/logs/page',
    method: 'get',
    params
  })
}

export function clearLogs() {
  return request({
    url: '/logs/clear',
    method: 'delete'
  })
}