/**
 * 后台管理鉴权。
 *
 * 设置环境变量 `ADMIN_PASSWORD` 后，所有后台 API 要求请求头
 * `x-admin-token` 与之匹配；未设置时后台完全开放（本地开发用）。
 */
export async function requireAdmin(request: Request): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return true;
  const token = request.headers.get("x-admin-token");
  return token === password;
}
