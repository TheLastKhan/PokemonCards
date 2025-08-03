import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import App from './App.vue'

import Pokemon from './components/Pokemon.vue'
import BattleScreen from './components/BattleScreen.vue'
import BattleHistory from './components/BattleHistory.vue'
import BattleResult from './components/BattleResult.vue'

const routes = [
  { path: '/', component: Pokemon },
  { path: '/battle-screen', component: BattleScreen },
  { path: '/battle-history', component: BattleHistory },
  { path: '/battle-result', component: BattleResult }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')



