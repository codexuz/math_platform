/** A website session that was signed out stays signed out, even from a copy of its cookie. */
export default defineEventHandler(refuseEndedSession)
