import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {path:'/recruit',component:()=>import('../views/Recruit.vue')},
    {path:'/graph',component:()=>import('../views/GraphView.vue')},
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/HomeView.vue')
    },
    {
      path: '/courses',
      name: 'Courses',
      component: () => import('../views/CoursesView.vue')
    },
    {
      path: '/questions',
      name: 'Questions',
      component: () => import('../views/QuestionsView.vue')
    },
    {
      path: '/interview-lab',
      name: 'InterviewLab',
      component: () => import('../views/InterviewLabView.vue')
    },
    {
      path: '/resources',
      name: 'Resources',
      component: () => import('../views/ResourcesView.vue')
    },
    {
      path: '/about',
      name: 'About',
      component: () => import('../views/AboutView.vue')
    },
    {
      path: '/error-collection',
      name: 'error-collection',
      component: () => import('../views/ErrorCollectionView.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/RegisterView.vue')
    }
  ]
})

export default router
