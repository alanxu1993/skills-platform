/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cygwin 环境不兼容 SWC 二进制，禁用 Turbopack
  turbopack: false,
};

module.exports = nextConfig;