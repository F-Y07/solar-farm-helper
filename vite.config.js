import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 使用相对路径 base：静态站点部署在根路径或 GitHub Pages 子路径都能正确加载资源
// 如需强制指定子路径，可设置 VITE_BASE=/仓库名/
export default defineConfig({
  plugins: [vue()],
  base: process.env.VITE_BASE || './',
})
