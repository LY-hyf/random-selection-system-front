import request from '@/utils/request'

/**
 * 通用 Excel 导出函数
 * 基于已封装好的 request 实例（自动携带 Authorization: Bearer <token> 请求头），
 * 以 blob 方式下载后端返回的 Excel 文件流。
 *
 * @param {string} url 接口路径（相对 /api 前缀，如 '/experts/export'）
 * @param {object} params 查询参数（如 { batchNo: 'xxx' }）
 * @param {string} [filename='导出.xlsx'] 下载的文件名
 * @returns {Promise<void>}
 */
export function downloadExcel(url, params, filename = '导出.xlsx') {
  return request({
    url,
    method: 'get',
    params,
    responseType: 'blob'
  }).then(res => {
    const blob = new Blob([res], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(a.href)
  })
}
