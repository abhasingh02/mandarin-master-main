const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/',
        redirect: '/login',
      },
      { path: 'login', component: () => import('pages/LoginPage.vue') },

      // Protected pages
      {
        path: 'home',
        component: () => import('pages/IndexPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'add',
        component: () => import('pages/AddCharacterPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'char/:symbol',
        component: () => import('pages/CharDetailPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'all-symbols',
        name: 'all-symbols',
        params: { list: [] },
        component: () => import('src/pages/AllSymbolsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'flashcard/:id',
        component: () => import('src/pages/FlashcardPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'flashcard',
        component: () => import('src/pages/FlashcardPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/vocabulary',
        component: () => import('pages/VocabularyPage.vue'),
      },
      {
        path: '/newchardetails',
        component: () => import('pages/GeminiCharacterDetails.vue'),
      },
      {
        path: '/writing/:symbol',
        name: 'writing',
        component: () => import('pages/WritingSymbol.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
]

export default routes
