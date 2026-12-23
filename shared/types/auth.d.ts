declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    role: 'student' | 'parent' | 'teacher' | 'admin'
    /** False until a new account has answered the onboarding questions (missing means done). */
    onboarded?: boolean
    /** The child the website is playing as, if not the account itself. */
    profile?: number
  }
  /** Stays on the server. */
  interface SecureSessionData {
    /** Until when the parents' page is open (server/utils/parent-pin.ts). */
    parentUntil?: number
  }
}
export {}
