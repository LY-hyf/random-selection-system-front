import request from '@/utils/request'

export function getPermissionPage(params) {
  return request({
    url: '/permissions/page',
    method: 'get',
    params
  })
}

export function getPermissionTree() {
  return request({
    url: '/permissions/tree',
    method: 'get'
  })
}

export function getUserMenus() {
  return request({
    url: '/permissions/menu',
    method: 'get'
  })
}

export function addPermission(data) {
  return request({
    url: '/permissions',
    method: 'post',
    data
  })
}

export function updatePermission(id, data) {
  return request({
    url: `/permissions/${id}`,
    method: 'put',
    data
  })
}

export function deletePermission(id) {
  return request({
    url: `/permissions/${id}`,
    method: 'delete'
  })
}