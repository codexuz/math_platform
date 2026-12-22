import { z } from 'zod'

const Body = z.object({ about: z.string().trim().max(12_000), count: z.number().int().min(1).max(20), /** The exercise they are for: its text or recording is what they ask about. */ exerciseId: z.number().int().positive().optional() })

/** Questions for an exercise or test, written by AI from a text or a topic. Nothing is kept: the admin picks which to add. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { about, count, exerciseId } = await readValid(event, Body)
  await providerConfig()
  const place = await stepPlaceInCourse(idParam(getRouterParam(event, 'id')))
  if (!place) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const x = exerciseId ? (await exerciseInCourse(exerciseId)).exercise : null
  const source = x?.form === 'reading' ? x.material?.passage?.uz : x?.form === 'listening' ? x.material?.transcript : null
  if (x && ['reading', 'listening'].includes(x.form) && !source) throw createError({ statusCode: 400, statusMessage: x.form === 'reading' ? 'Write the reading text first.' : 'Write what is said in the recording first.' })
  const instructions = [
    source ? `learners ${x!.form === 'reading' ? 'read' : 'listen to'} this first; every question is about it and can be answered from it alone:\n${source.slice(0, 10_000)}` : '',
    about ? `write the questions from this text or topic:\n${about}` : ''
  ].filter(Boolean).join('\n')
  const prompt = await stepRequest(place, { lecture: false, exercises: false, questions: count, instructions })
  const out = await aiJson<{ questions?: unknown }>({ feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000, prompt })
  const questions = await checkedQuestions(out.questions, count, user.id)
  if (!questions.length) throw createError({ statusCode: 502, statusMessage: 'The model sent no usable question. Say more about the topic and try again.' })
  return { questions: questions.map(q => ({ type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty })), dropped: count - questions.length }
})
