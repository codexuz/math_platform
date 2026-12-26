/** Where a try is done and looked at. Tries at mock tests are numbered on their own, so they have addresses of their own on the same two pages. */
export const tryPlace = (mock: boolean) => ({
  api: triesPath(mock),
  run: (id: number) => (mock ? `/app/mocks/run/${id}` : `/app/test/${id}`),
  result: (id: number) => (mock ? `/app/mocks/result/${id}` : `/app/results/${id}`)
})
/** The place the page at this path is for. */
export const placeOf = (path: string) => tryPlace(path.startsWith('/app/mocks/'))
