/** What finishing a part of a lesson did to the lesson, kept until its page shows it. */
export function useSettled() {
  const settled = useState<{ coins: number, chest: boolean, course: boolean } | null>('settled', () => null)
  function note(s: Partial<Settled> | null | undefined) {
    if (!s?.lesson) return
    settled.value = { coins: s.coins ?? 0, chest: !!s.chest, course: !!s.course }
    refreshGame()
    clearNuxtData('path')
  }
  return { settled, note }
}
