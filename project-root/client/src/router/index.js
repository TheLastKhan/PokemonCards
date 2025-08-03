import { createRouter, createWebHistory } from 'vue-router'
// import App from '@/App.vue'
// import HomeView from '../views/HomeView.vue'
import Pokemon from '../components/Pokemon.vue'
import BattleScreen from '../components/BattleScreen.vue'
import BattleHistory from '../components/BattleHistory.vue'
import BattleResult from '../components/BattleResult.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // {
    //   path: '/',
    //   name: 'home',
    //   component: HomeView,
    // },
    // {
    //   path: '/',
    //   name: 'home',
    //   component: App,
    // },
    // {
    //   path: '/about',
    //   name: 'about',
    //   // route level code-splitting
    //   // this generates a separate chunk (About.[hash].js) for this route
    //   // which is lazy-loaded when the route is visited.
    //   component: () => import('../views/AboutView.vue'),
    // },
    {
      path: '/',
      name: 'Pokemon',
      component: Pokemon,
      // component: () => import('@/components/Pokemon.vue')
    },
    {
      path: '/battle-screen',
      name: 'BattleScreen',
      component: BattleScreen,
      // component: () => import('@/views/BattleScreen.vue'),
    },
    {
    path: '/battle-history',
    name: 'BattleHistory',
    component: BattleHistory
    },
    {
      path: '/battle-result',
      name: 'BattleResult',
      component: BattleResult
    }
  ],
})

export default router



