<script setup>
const tabs = [
  { to: '/terms', label: '节气', icon: '🌾' },
  { to: '/proverb', label: '农谚', icon: '📜' },
  { to: '/tasks', label: '农事', icon: '🗒️' },
  { to: '/identify', label: '识物', icon: '🔍' },
  { to: '/settings', label: '设置', icon: '⚙️' },
]
</script>

<template>
  <nav class="tabbar">
    <router-link v-for="t in tabs" :key="t.to" :to="t.to" class="tab" active-class="active">
      <span class="icon">{{ t.icon }}</span>
      <span class="label">{{ t.label }}</span>
    </router-link>
  </nav>
</template>

<style scoped>
.tabbar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 480px; background: rgba(255,255,255,.96);
  backdrop-filter: blur(10px); border-top: 1px solid var(--line);
  display: flex; padding: 6px 0 calc(6px + env(safe-area-inset-bottom)); z-index: 20;
}
.tab { flex: 1; text-align: center; text-decoration: none; color: var(--text-sub); font-size: 11px; transition: color .2s; }
.tab .icon { display: block; font-size: 21px; line-height: 1.3; }
.tab.active { color: var(--primary); font-weight: 700; }
.tab.active .icon { transform: translateY(-1px); }
</style>
