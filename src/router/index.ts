import { createRouter, createWebHistory } from 'vue-router'
import InvitationPage from '../pages/InvitationPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: InvitationPage },
    {
      path: '/admin',
      component: () => import('../pages/admin/AdminLayout.vue'),
      children: [
        { path: '', component: () => import('../pages/admin/OverviewPage.vue') },
        { path: 'guests', component: () => import('../pages/admin/GuestsPage.vue') },
        { path: 'rsvps', component: () => import('../pages/admin/RsvpsPage.vue') },
        { path: 'content', component: () => import('../pages/admin/ContentPage.vue') },
        { path: 'guestbook', component: () => import('../pages/admin/GuestbookPage.vue') },
      ],
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Private pages ask not to be indexed. Access control is enforced by the rules, not by this.
router.afterEach((to) => {
  const isPrivate = to.path.startsWith('/admin') || 'invite' in to.query
  let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
  if (!isPrivate) return meta?.remove()
  if (!meta) {
    meta = document.head.appendChild(document.createElement('meta'))
    meta.name = 'robots'
  }
  meta.content = 'noindex, nofollow'
})
