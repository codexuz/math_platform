declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    role: 'student' | 'parent' | 'teacher' | 'admin'
  }
}
export {}
