import { createRouter, createWebHashHistory } from 'vue-router'

// 使用 hash 路由：GitHub Pages 等静态托管不支持 history 模式的服务端重定向
const routes = [
  { path: '/', redirect: '/terms' },
  { path: '/terms', name: 'terms', component: () => import('../views/TermsView.vue') },
  { path: '/proverb', name: 'proverb', component: () => import('../views/ProverbView.vue') },
  { path: '/tasks', name: 'tasks', component: () => import('../views/TasksView.vue') },
  { path: '/identify', name: 'identify', component: () => import('../views/IdentifyView.vue') },
  { path: '/settings', name: 'settings', component: () => import('../views/SettingsView.vue') },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})
