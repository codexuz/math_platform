/**
 * Who the app is for. Learners choose a grade up to `MAX_GRADE`; levels of higher grades stay in
 * the database and in the admin area, but learners do not see them.
 */
export const MAX_GRADE = 5
export const GRADES = Array.from({ length: MAX_GRADE }, (_, i) => i + 1)
/** A grade the forms can show: an older account's higher one becomes the top grade. */
export const shownGrade = (grade: number | null | undefined) => Math.min(grade || 1, MAX_GRADE)

/**
 * Preparation for the specialised schools (grades 4–8): the exam courses, topics, contests, mistakes
 * and plan. Switched off for learners; nothing is deleted, and `true` brings it all back.
 */
export const EXAM_PREP: boolean = false
/** The pages that belong to it. */
export const EXAM_PAGES = /^\/app\/(exam|topics|lessons|contests|mistakes|analytics|settings)(\/|$)/
