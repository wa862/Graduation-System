import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import store from './store'

// 初始化应用数据
store.initialize()

// 创建uni-app应用实例
export function createApp() {
  const app = createSSRApp(App)
  
  // 创建并使用Pinia
  const pinia = createPinia()
  app.use(pinia)
  
  // 将store挂载到app实例上
  app.config.globalProperties.$store = store
  
  return {
    app
  }
}