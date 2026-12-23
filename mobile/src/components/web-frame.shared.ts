/** What the native and web frames share. */
export interface WebFrameProps {
  uri: string
  onLoaded: () => void
  onFailed: () => void
  /** Asked at every address the page goes to; true when the app takes over there, and the page is done with. */
  onVisit: (url: string) => boolean
}
