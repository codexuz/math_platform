/** The voice services, the voice of each taught language, and how much is recorded. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { settings, ready, voiceOf } = await speechSetup()
  const lines = await speechLines()
  const key = (k?: Sealed) => ({ hasKey: !!k?.data, hint: k?.hint ?? null, readable: k?.data ? unseal(k) !== null : null })
  return {
    ready,
    easyvoice: key(settings.easyvoice.apiKey),
    speechify: key(settings.speechify.apiKey),
    languages: Object.keys(LANGUAGES).filter(lang => lines.some(l => l.lang === lang)).map((lang) => {
      const own = lines.filter(l => l.lang === lang)
      const voice = voiceOf(lang)
      return { lang, chosen: settings.voices[lang] ?? null, voice, total: own.length, recorded: own.filter(l => l.file).length, other: own.filter(l => l.file && l.voice !== 'upload' && l.voice !== voice).length, example: own[0]!.text }
    }),
    job: await speechJob()
  }
})
