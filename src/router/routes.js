const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      { path: 'add', component: () => import('pages/AddCharacterPage.vue') },
      { path: 'char/:symbol', component: () => import('pages/CharDetailPage.vue') },
      { path: '/all-symbols', component: () => import('src/pages/AllSymbolsPage.vue') },
    ],
  },
]

export default routes
