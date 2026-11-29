import { createRouter, createWebHistory } from 'vue-router'
import { useStore } from './lib/store'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      component: () => import('./layouts/PublicLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('./pages/public/HomePage.vue') },
        { path: 'search', name: 'search', component: () => import('./pages/public/SearchPage.vue') },
        { path: 'trip/:id', name: 'trip', component: () => import('./pages/public/TripDetailPage.vue') },
        { path: 'checkout', name: 'checkout', meta: { requiresAuth: true }, component: () => import('./pages/public/CheckoutPage.vue') },
        { path: 'payment', name: 'payment', meta: { requiresAuth: true }, component: () => import('./pages/public/PaymentPage.vue') },
        { path: 'success/:orderId', name: 'success', component: () => import('./pages/public/SuccessPage.vue') },
      ],
    },
    { path: '/login', name: 'login', component: () => import('./pages/public/LoginPage.vue') },
    {
      path: '/account',
      meta: { requiresAuth: true },
      component: () => import('./layouts/UserLayout.vue'),
      children: [
        { path: '', name: 'account-home', component: () => import('./pages/user/OverviewPage.vue') },
        { path: 'orders', name: 'account-orders', component: () => import('./pages/user/OrdersPage.vue') },
        { path: 'orders/:id', name: 'account-order', component: () => import('./pages/user/OrderDetailPage.vue') },
        { path: 'passengers', name: 'account-passengers', component: () => import('./pages/user/PassengersPage.vue') },
        { path: 'profile', name: 'account-profile', component: () => import('./pages/user/ProfilePage.vue') },
      ],
    },
    {
      path: '/admin',
      meta: { requiresAuth: true, requiresAdmin: true },
      component: () => import('./layouts/AdminLayout.vue'),
      children: [
        { path: '', name: 'admin-home', component: () => import('./pages/admin/OverviewPage.vue') },
        { path: 'orders', name: 'admin-orders', component: () => import('./pages/admin/OrdersPage.vue') },
        { path: 'orders/:id', name: 'admin-order', component: () => import('./pages/admin/OrderDetailPage.vue') },
        { path: 'trips', name: 'admin-trips', component: () => import('./pages/admin/TripsPage.vue') },
        { path: 'trips/new', name: 'admin-trip-new', component: () => import('./pages/admin/TripFormPage.vue') },
        { path: 'trips/:id', name: 'admin-trip', component: () => import('./pages/admin/TripDetailPage.vue') },
        { path: 'trips/:id/edit', name: 'admin-trip-edit', component: () => import('./pages/admin/TripFormPage.vue') },
        { path: 'customers', name: 'admin-customers', component: () => import('./pages/admin/CustomersPage.vue') },
        { path: 'customers/new', name: 'admin-customer-new', component: () => import('./pages/admin/CustomerFormPage.vue') },
        { path: 'customers/:id', name: 'admin-customer', component: () => import('./pages/admin/CustomerFormPage.vue') },
        { path: 'payments', name: 'admin-payments', component: () => import('./pages/admin/PaymentsPage.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./pages/NotFoundPage.vue') },
  ],
})

// Pemesanan butuh akun: tamu diarahkan ke login lalu kembali ke halaman tujuan.
router.beforeEach((to) => {
  const { state } = useStore()
  if (!to.meta.requiresAuth || state.user) {
    if (to.meta.requiresAdmin && state.user?.role !== 'admin') return { name: 'account-home' }
    return true
  }
  return { name: 'login', query: { redirect: to.fullPath } }
})
