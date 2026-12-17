/**
 * The student's goal from onboarding (exams, grade, exam date, scores). Until accounts exist it
 * lives in a cookie, so the server renders the home page with it. Without one, a sample goal shows
 * what the home looks like.
 */
export function sampleGoal(): Goal {
  const d = new Date(Date.now() + 48 * 86400000)
  return { exams: ['ms', 'sat'], exam: 'ms', grade: 11, date: d.toISOString().slice(0, 10), target: 85, current: 62, name: '' }
}

export function useGoal() {
  const cookie = useCookie<Goal | null>('goal', { default: () => null, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const isSample = computed(() => !cookie.value)
  const goal = computed<Goal>(() => {
    const g = cookie.value
    if (!g || !Array.isArray(g.exams) || !g.exams.length) return sampleGoal()
    return { ...g, exams: g.exams.filter(isExamKey), exam: isExamKey(g.exam) ? g.exam : g.exams[0]! }
  })
  const exam = computed(() => examByKey(goal.value.exam)!)
  function save(g: Goal) { cookie.value = g }
  function switchExam(key: ExamKey) { cookie.value = { ...goal.value, exam: key } }
  return { goal, exam, isSample, save, switchExam }
}
