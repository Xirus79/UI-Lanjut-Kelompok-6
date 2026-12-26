import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/style.css'
import { useTheme } from './composables/useTheme'

useTheme().init()
createApp(App).use(router).mount('#app')
