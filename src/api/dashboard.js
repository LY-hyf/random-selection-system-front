import request from '@/utils/request'

export function getDashboardStatistics() {
  return request({
    url: '/dashboard/statistics',
    method: 'get'
  })
}

export function getTechnicalDistribution() {
  return request({
    url: '/dashboard/technical-distribution',
    method: 'get'
  })
}

export function getLevelDistribution() {
  return request({
    url: '/dashboard/level-distribution',
    method: 'get'
  })
}

export function getApplyTypeDistribution() {
  return request({
    url: '/dashboard/apply-type-distribution',
    method: 'get'
  })
}

export function getExtractTrend() {
  return request({
    url: '/dashboard/extract-trend',
    method: 'get'
  })
}

export function getLatestExtracts(params) {
  return request({
    url: '/dashboard/latest-extracts',
    method: 'get',
    params
  })
}