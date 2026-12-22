import { z } from 'zod'

const Body = z.object({ kinds: z.array(z.enum(EXERCISE_KINDS)).min(1, 'Choose what to write.'), about: z.string().trim().max(12_000).default('') })

/** Exercises for a lesson, written by AI from its title or a teacher's text. Nothing is kept: the teacher picks which to add. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { kinds, about } = await readValid(event, Body)
  await providerConfig()
  const place = await stepPlaceInCourse(idParam(getRouterParam(event, 'id')))
  if (!place) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const { subject } = place
  const allowed = kinds.filter(k => exerciseKinds(subject).includes(k))
  if (!allowed.length) throw createError({ statusCode: 400, statusMessage: 'This course cannot have these exercises.' })
  const out = await aiJson<Record<string, unknown>>({ feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000, prompt: await exercisesRequest(place, allowed, about) })
  const words = isTaughtLang(subject) && allowed.includes('words') ? draftWords(toWords(out.words, subject), subject, await allWords()) : []
  const activities = replyActivities(out)
  if (words.length < 2 && !activities.length) throw createError({ statusCode: 502, statusMessage: 'The model sent no usable exercise. Say more about the lesson and try again.' })
  return { words: words.length >= 2 ? words : [], activities }
})
