import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'
const v = import.meta.glob('../views/*.vue')
const page = n => v[`../views/${n}View.vue`]
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: page('Home') },
    { path: '/tim', component: page('Team') },
    { path: '/profile/:id', component: page('Profile'), props: true },
    { path: '/proyek', component: page('Projects') },
    { path: '/proyek/:memberId/:pid', component: page('ProjectDetail'), props: true },
    { path: '/kontak', component: page('Contact') },
    { path: '/login', component: page('Login') },
    { path: '/admin', component: page('Admin'), meta: { admin: true } },
    { path: '/:x(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})
router.beforeEach(to => (to.meta.admin && !useAuth().isAdmin.value ? '/login' : true))
export default router
