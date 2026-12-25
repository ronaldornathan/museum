import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from 'vue-router'

import MainLayout from '../layouts/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/Home.vue'),
      },
      {
        path: 'explore',
        name: 'explore',
        component: () => import('../pages/Explore.vue'),
      },
      {
        path: 'history',
        name: 'history',
        component: () => import('../pages/ArtHistory.vue'),
      },
      {
        path: 'exhibitions',
        name: 'exhibitions',
        component: () => import('../pages/Exhibitions.vue'),
      },
      {
        path: 'collections',
        name: 'collections',
        component: () => import('../pages/Collections.vue'),
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../pages/Profile.vue'),
      },
      {
        path: 'auth',
        name: 'auth',
        component: () => import('../pages/Auth.vue'),
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('../pages/About.vue'),
      },
      {
        path: 'terms',
        name: 'terms',
        component: () => import('../pages/Terms.vue'),
      },
      {
        path: 'privacy',
        name: 'privacy',
        component: () => import('../pages/Privacy.vue'),
      },
      {
        path: 'artwork/:id',
        name: 'artwork',
        component: () => import('../pages/Artwork.vue'),
      },
      {
        path: 'artwork',
        redirect: '/artwork/1',
      },
    ],
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})
