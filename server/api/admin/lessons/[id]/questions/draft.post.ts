import { z } from 'zod'

const Body = z.object({ about: z.string().trim().max(12_000), count: z.number().int().min(1).max(20) })

/** Questions for a lesson or test, written by AI from a text or a topic. Nothing is kept: the admin picks which to add. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { about, count } = await readValid(event, Body)
  await providerConfig()
  const place = await stepPlaceInCourse(idParam(getRouterParam(event, 'id')))
  if (!place) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const prompt = await stepRequest(place, { lecture: false, exercises: false, questions: count, instructions: about ? `write the questions from this text or topic:\n${about}` : '' })
  const out = await aiJson<{ questions?: unknown }>({ feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000, prompt })
  const questions = await checkedQuestions(out.questions, count, user.id)
  if (!questions.length) throw createError({ statusCode: 502, statusMessage: 'The model sent no usable question. Say more about the topic and try again.' })
  return { questions: questions.map(q => ({ type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty })), dropped: count - questions.length }
})
