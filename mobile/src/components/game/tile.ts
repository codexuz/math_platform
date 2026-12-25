/** The answers one can press: plain with a thick lower edge, violet when chosen, then green or red. */
const LOOK = { plain: 'border-border bg-card', on: 'border-primary bg-secondary', ok: 'border-success bg-success-soft', bad: 'border-destructive bg-destructive/10', off: 'border-border bg-card opacity-55' }
export type TileLook = keyof typeof LOOK
export const tile = (look: TileLook) => `rounded-xl border-2 border-b-4 ${LOOK[look]}`
