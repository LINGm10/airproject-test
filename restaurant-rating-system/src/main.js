import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import './assets/styles/global.css'
import './assets/styles/element-overrides.css'
import { setupGuards } from './router/guards'
import { clearLegacyData } from './api/storage'

// 清理旧的 Mock 数据
clearLegacyData()

const app = createApp(App)
app.use(ElementPlus)
const pinia = createPinia()
app.use(pinia)
app.use(router)
setupGuards()
app.mount('#app')
