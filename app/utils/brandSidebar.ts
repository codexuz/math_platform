/**
 * The solid violet sidebar (as on Makon), shared by the student and admin layouts: white rows, the
 * current one on a lighter pill, uppercase group labels. Contrast on `--color-side`: rows 5.6:1,
 * labels 4.7:1, the current row 4.9:1.
 */
export const BRAND_SIDEBAR_UI = {
  root: 'bg-side border-e-0 dark:bg-side-dark text-white',
  content: 'bg-side dark:bg-side-dark text-white',
  header: 'h-16',
  footer: 'border-t border-white/15'
}

const NAV_UI = {
  link: 'py-2 text-[0.925rem] font-medium text-white/85 hover:text-white data-active:text-white data-active:before:bg-white/20 hover:not-data-active:before:bg-white/10 focus-visible:before:ring-white/70 data-disabled:text-white/50',
  linkLeadingIcon: 'size-5 text-white/75 group-hover:text-white group-data-active:text-white group-data-disabled:text-white/40',
  linkTrailingBadge: 'font-semibold',
  linkTrailingBadgeSize: 'sm' as const,
  label: 'px-3 pt-4 pb-1 text-white/75',
  separator: 'hidden'
}

/**
 * The sidebar menu's look. Collapsed, each row is a 40px square centred on the 32px rail (hence -mx-1), so the current row's pill
 * sits evenly around its icon (a fixed side padding would push the icon off-centre).
 */
export function brandNavUi(collapsed?: boolean) {
  return { ...NAV_UI, link: `${NAV_UI.link} ${collapsed ? 'size-10 -mx-1 justify-center px-0' : 'px-3'}` }
}
