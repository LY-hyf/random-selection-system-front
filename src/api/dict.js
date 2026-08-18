import request from '@/utils/request'

export function getDictByType(dictType) {
  return request({
    url: `/dicts/type/${dictType}`,
    method: 'get'
  })
}

export function getAllDicts() {
  return request({
    url: '/dicts/all',
    method: 'get'
  })
}