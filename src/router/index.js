import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const views = import.meta.glob('../views/*.vue')
const page = name => views[`../views/${name}View.vue`]

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: page('Home'), meta: { title: 'PortoLink — Team & Individual Portfolio' } },
    { path: '/tim', name: 'team', component: page('Team'), meta: { title: 'Tim — PortoLink' } },
    { path: '/profile/:id', name: 'profile', component: page('Profile'), props: true, meta: { title: 'Profil Anggota — PortoLink' } },
    { path: '/proyek', name: 'projects', component: page('Projects'), meta: { title: 'Proyek — PortoLink' } },
    { path: '/proyek/:id', name: 'project-detail', component: page('ProjectDetail'), props: true, meta: { title: 'Detail Proyek — PortoLink' } },
    { path: '/proyek/:memberId/:pid', redirect: to => `/proyek/${to.params.pid}` },
    { path: '/kontak', name: 'contact', component: page('Contact'), meta: { title: 'Kontak — PortoLink' } },
    { path: '/login', name: 'login', component: page('Login'), meta: { title: 'Login Admin — PortoLink' } },
    { path: '/admin', name: 'admin', component: page('Admin'), meta: { admin: true, title: 'Panel Admin — PortoLink' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach(to => {
  if (to.meta.title) document.title = to.meta.title
  if (to.meta.admin && !useAuth().isAdmin.value) return '/login'
  return true
})

export default router
