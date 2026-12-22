import { BLOCK, PAD } from '#shared/look'

/** Where a column of the path starts, as CSS: the path is as wide as its box. */
export const pathX = (col: number) => `calc(${PAD}px + (100% - ${PAD * 2 + BLOCK}px) * ${col} / 3)`
