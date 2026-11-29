/**
 * 个人网站统计 Worker（Cloudflare Workers + D1）
 * ------------------------------------------------------------------
 * 路由：
 *   GET  /api/visits  → 访问量 value + 1，返回最新值
 *   GET  /api/likes   → 查询并返回当前点赞数
 *   POST /api/likes   → 点赞 value + 1，返回最新值
 *   其他请求           → 交给 env.ASSETS.fetch 返回静态资源（index.html）
 * ------------------------------------------------------------------
 * 说明：
 *   使用 SQL 的 UPDATE ... RETURNING，让“自增”与“读取最新值”在同一条
 *   语句内原子完成，即使高并发访问也不会丢失计数或读到过期值。
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    // CORS 预检请求：直接放行（便于本地调试 / 跨域访问）
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    // GET /api/visits：访问量自增并返回最新值
    if (path === "/api/visits" && method === "GET") {
      const row = await env.DB.prepare(
        "UPDATE stats SET value = value + 1 WHERE key = 'visits' RETURNING value"
      ).first();
      return json({ visits: row.value });
    }

    // GET /api/likes：查询并返回当前点赞数
    if (path === "/api/likes" && method === "GET") {
      const row = await env.DB.prepare(
        "SELECT value FROM stats WHERE key = 'likes'"
      ).first();
      return json({ likes: row.value });
    }

    // POST /api/likes：点赞自增并返回最新值
    if (path === "/api/likes" && method === "POST") {
      const row = await env.DB.prepare(
        "UPDATE stats SET value = value + 1 WHERE key = 'likes' RETURNING value"
      ).first();
      return json({ likes: row.value });
    }

    // 其他请求：返回静态资源（index.html 等）
    return env.ASSETS.fetch(request);
  },
};

/** 统一 JSON 响应（附带 CORS 头） */
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(),
    },
  });
}

/** CORS 响应头 */
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}
