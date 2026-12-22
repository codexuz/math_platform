/**
 * Who the app is for. Learners choose a grade up to `MAX_GRADE`; levels of higher grades stay in
 * the database and in the admin area, but learners do not see them.
 */
export const MAX_GRADE = 5
export const GRADES = Array.from({ length: MAX_GRADE }, (_, i) => i + 1)
/** A grade the forms can show: an older account's higher one becomes the top grade. */
export const shownGrade = (grade: number | null | undefined) => Math.min(grade || 1, MAX_GRADE)
