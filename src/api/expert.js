import request from '@/utils/request'

export function getExpertPage(params) {
  return request({
    url: '/experts/page',
    method: 'get',
    params
  })
}

export function getExpertFilterOptions() {
  return request({
    url: '/experts/filter-options',
    method: 'get'
  })
}

export function extractExperts(data) {
  return request({
    url: '/experts/extract',
    method: 'post',
    data
  })
}

export function getExtractHistory(params) {
  return request({
    url: '/experts/extract-history',
    method: 'get',
    params
  })
}

export function addExpert(data) {
  return request({
    url: '/experts',
    method: 'post',
    data
  })
}

export function getExpertDetail(id) {
  return request({
    url: `/experts/${id}`,
    method: 'get'
  })
}

export function updateExpert(id, data) {
  return request({
    url: `/experts/${id}`,
    method: 'put',
    data
  })
}

export function deleteExpert(id) {
  return request({
    url: `/experts/${id}`,
    method: 'delete'
  })
}

export function importExperts(data) {
  return request({
    url: '/experts/import',
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data
  })
}

export function downloadImportTemplate() {
  return request({
    url: '/experts/import/template',
    method: 'get',
    responseType: 'blob'
  })
}

export function getImportRecords(params) {
  return request({
    url: '/experts/import-records',
    method: 'get',
    params
  })
}

export function getImportResult(taskId) {
  return request({
    url: `/experts/import/result/${taskId}`,
    method: 'get'
  })
}