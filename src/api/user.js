import request from '@/utils/request'

export function getUserPage(params) {
  return request({
    url: '/users/page',
    method: 'get',
    params
  })
}

export function addUser(data) {
  return request({
    url: '/users',
    method: 'post',
    data
  })
}

export function updateUser(id, data) {
  return request({
    url: `/users/${id}`,
    method: 'put',
    data
  })
}

export function deleteUser(id) {
  return request({
    url: `/users/${id}`,
    method: 'delete'
  })
}

export function resetPassword(id, newPassword) {
  return request({
    url: `/users/${id}/reset-password`,
    method: 'put',
    data: { newPassword }
  })
}

export function getUserRoles(id) {
  return request({
    url: `/users/${id}/roles`,
    method: 'get'
  })
}

export function assignUserRoles(id, roleIds) {
  // 过滤掉 null/undefined
  const validRoleIds = roleIds.filter(id => id !== null && id !== undefined);
  return request({
    url: `/users/${id}/roles`,
    method: 'put',
    data: { roleIds: validRoleIds }
  })
}