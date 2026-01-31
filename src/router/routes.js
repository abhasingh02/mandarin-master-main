const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/',
        redirect: '/home',
      },
      { path: 'login', component: () => import('pages/LoginPage.vue') },

      // Protected pages
      {
        path: 'home',
        component: () => import('pages/IndexPage.vue'),
      },
      {
        path: 'add',
        component: () => import('pages/AddCharacterPage.vue'),
      },
      {
        path: 'vocabulary',
        component: () => import('pages/VocabularyPage.vue'),
      },
      {
        path: 'words',
        component: () => import('pages/WordDictionaryPage.vue'),
      },
      {
        path: 'char/:symbol',
        component: () => import('pages/CharDetailPage.vue'),
      },
      {
        path: 'all-symbols',
        name: 'all-symbols',
        params: { list: [] },
        component: () => import('src/pages/AllSymbolsPage.vue'),
      },
      {
        path: 'flashcard/:id',
        component: () => import('src/pages/FlashcardPage.vue'),
      },
      {
        path: 'flashcard',
        component: () => import('src/pages/FlashcardPage.vue'),
      },
      {
        path: '/newchardetails',
        component: () => import('pages/GeminiCharacterDetails.vue'),
      },
      {
        path: '/writing/:symbol',
        name: 'writing',
        component: () => import('pages/WritingSymbol.vue'),
      },
    ],
  },
]

export default routes
