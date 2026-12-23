/** Every way out of the website (the sign-out button, a deleted account, the app's sign-in page) ends the session for good. */
export default defineNitroPlugin(() => {
  sessionHooks.hook('clear', (_session, event) => endSession(event as Parameters<typeof endSession>[0]))
})
