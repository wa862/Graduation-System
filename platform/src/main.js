import '@fortawesome/fontawesome-free/css/all.min.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import './assets/layout.css'
import { actions } from './store'

// 创建Vue应用实例
const app = createApp(App)

// 使用路由
app.use(router)

// 初始化应用状态
actions.initializeApp()

// 挂载应用
app.mount('#app')
