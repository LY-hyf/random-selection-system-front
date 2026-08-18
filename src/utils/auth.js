// Token 存储工具
// 使用 localStorage 存储 JWT，避免 js-cookie 对 token 中特殊字符（如 +、=、/）进行 URI 编码，
// 从而确保发送给后端的 token 与后端签发的一致。
const TokenKey = 'Admin-Token'

export function getToken() {
  return localStorage.getItem(TokenKey)
}

export function setToken(token) {
  return localStorage.setItem(TokenKey, token)
}

export function removeToken() {
  return localStorage.removeItem(TokenKey)
}