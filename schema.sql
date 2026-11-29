-- =====================================================================
-- D1 数据库初始化脚本
-- 执行：npx wrangler d1 execute stats-db --file=schema.sql
-- =====================================================================

-- 统计表：key 为主键，value 为整数统计值
CREATE TABLE IF NOT EXISTS stats (
  key   TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);

-- 初始数据：访问量与点赞数都从 0 开始
-- 使用 INSERT OR IGNORE 保证重复执行不会出错
INSERT OR IGNORE INTO stats (key, value) VALUES ('visits', 0);
INSERT OR IGNORE INTO stats (key, value) VALUES ('likes', 0);
