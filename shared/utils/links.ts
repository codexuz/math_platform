/** Links that admins put on news, ads and story slides: a web page, or a page of the student site that the phone app has too. */

/** The student pages an admin can choose by name. */
export const APP_PAGES = [
  { url: '/app', label: 'Home (the learning path)' },
  { url: '/app/courses', label: 'Courses' },
  { url: '/app/tests', label: 'Tests' },
  { url: '/app/quests', label: 'Missions and games' },
  { url: '/app/ranking', label: 'Ranking' },
  { url: '/app/profile', label: 'Profile' }
]
/** Opens the path on one course. */
export const courseLink = (id: number) => `/app?course=${id}`

const SCREENS: Record<string, string> = { '': '/', 'courses': '/courses', 'tests': '/tests', 'quests': '/missions', 'ranking': '/ranking', 'profile': '/profile', 'tutor': '/tutor' }
/** Pages with the same address in the app. */
const NUMBERED = /^(lesson|exercise|mocks)\/\d+$/

/** The phone app's screen for a page of the site, or null when only the website has it. */
export function appScreen(url: string): string | null {
  const [path = '', query = ''] = url.split('#')[0]!.split('?')
  if (!/^\/app(\/|$)/.test(path)) return null
  const page = path.slice(4).replace(/^\/|\/$/g, '')
  if (page === '') {
    const course = /(?:^|&)course=(\d+)/.exec(query)?.[1]
    return course ? `/?course=${course}` : '/'
  }
  return SCREENS[page] ?? (NUMBERED.test(page) || /^games\/[a-z]+$/.test(page) ? `/${page}` : null)
}
