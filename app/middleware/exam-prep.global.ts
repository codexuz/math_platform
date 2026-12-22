/** While exam preparation is switched off, its pages lead to the learner's path. */
export default defineNuxtRouteMiddleware((to) => {
  if (!EXAM_PREP && EXAM_PAGES.test(to.path)) return navigateTo('/app', { replace: true })
})
