import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {path:'/companies',component:()=>import('../views/Companies.vue')},
    {path:'/showcase',component:()=>import('../views/ShowcaseView.vue')},
    {path:'/graph',component:()=>import('../views/GraphView.vue')},
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('../views/DashboardView.vue')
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
      path: '/resources',
      name: 'Resources',
      component: () => import('../views/ResourcesView.vue')
    },
    {
      path: '/students',
      name: 'Students',
      component: () => import('../views/StudentsView.vue')
    },
    {
      path: '/interview-questions',
      name: 'InterviewQuestions',
      component: () => import('../views/InterviewQuestionsView.vue')
    },
    {
      path: '/error-management',
      name: 'error-management',
      component: () => import('../views/ErrorManagementView.vue')
    },
    {
      path: '/error-records',
      name: 'ErrorRecords',
      component: () => import('../views/ErrorRecordsView.vue')
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('../views/SettingsView.vue')
    }
  ]
})

export default router
