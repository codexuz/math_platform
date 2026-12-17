/**
 * Nuxt UI theme, after Ziyoly's look: chunky rounded controls with a coloured lip underneath that
 * presses down, soft tinted cards with the same lip, pill filters, and roomy inputs. The brand
 * stays Mathmee's: dodger blue (primary), sunny yellow (secondary) and lime green (success).
 * Inside the student app (`.game`, see main.css) the type is Nunito and headings are heavier.
 * Tones per section live in main.css (`.tone-*`, `.tint-card`).
 */
const lip = 'transition-[transform,box-shadow,background-color,color,filter] duration-100 active:translate-y-[3px] disabled:translate-y-0 aria-disabled:translate-y-0'

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'dodger',
      secondary: 'sun',
      success: 'grass',
      neutral: 'slate'
    },

    button: {
      slots: {
        base: `rounded-xl font-bold touch-manipulation select-none ${lip}`
      },
      variants: {
        size: {
          xs: { base: 'px-2.5 py-1 text-xs gap-1 rounded-lg' },
          sm: { base: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg' },
          md: { base: 'px-3.5 py-2 text-sm gap-1.5' },
          lg: { base: 'px-4 py-2.5 text-sm gap-2' },
          xl: { base: 'px-5 py-3 text-base gap-2 rounded-2xl' }
        }
      },
      compoundVariants: [
        { color: 'primary', variant: 'solid', class: 'hover:bg-primary hover:brightness-110 active:bg-primary shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-primary),black_30%)] active:shadow-none' },
        { color: 'secondary', variant: 'solid', class: 'text-ink bg-secondary-400 hover:bg-secondary-300 active:bg-secondary-400 disabled:bg-secondary-400 aria-disabled:bg-secondary-400 shadow-[0_3px_0_0_var(--ui-color-secondary-600)] active:shadow-none' },
        { color: 'success', variant: 'solid', class: 'text-success-950 bg-success-400 hover:bg-success-300 active:bg-success-400 disabled:bg-success-400 aria-disabled:bg-success-400 shadow-[0_3px_0_0_var(--ui-color-success-600)] active:shadow-none dark:text-success-950' },
        { color: 'info', variant: 'solid', class: 'hover:bg-info hover:brightness-110 active:bg-info shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-info),black_30%)] active:shadow-none' },
        { color: 'warning', variant: 'solid', class: 'hover:bg-warning hover:brightness-110 active:bg-warning shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-warning),black_30%)] active:shadow-none' },
        { color: 'error', variant: 'solid', class: 'hover:bg-error hover:brightness-110 active:bg-error shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-error),black_30%)] active:shadow-none' },
        { color: 'neutral', variant: 'solid', class: 'hover:bg-inverted hover:brightness-125 shadow-[0_3px_0_0_rgb(0_0_0/0.45)] active:shadow-none' },
        { color: 'primary', variant: 'outline', class: 'ring-2 ring-primary/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-primary)_45%,transparent)] active:shadow-none' },
        { color: 'secondary', variant: 'outline', class: 'ring-2 ring-secondary/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-secondary)_45%,transparent)] active:shadow-none' },
        { color: 'success', variant: 'outline', class: 'ring-2 ring-success/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-success)_45%,transparent)] active:shadow-none' },
        { color: 'info', variant: 'outline', class: 'ring-2 ring-info/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-info)_45%,transparent)] active:shadow-none' },
        { color: 'warning', variant: 'outline', class: 'ring-2 ring-warning/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-warning)_45%,transparent)] active:shadow-none' },
        { color: 'error', variant: 'outline', class: 'ring-2 ring-error/45 bg-default shadow-[0_3px_0_0_color-mix(in_oklab,var(--ui-error)_45%,transparent)] active:shadow-none' },
        { color: 'neutral', variant: 'outline', class: 'ring-2 ring-accented bg-default hover:bg-elevated/60 shadow-[0_3px_0_0_var(--ui-border-accented)] active:shadow-none' },
        { color: 'neutral', variant: 'subtle', class: 'ring-2 ring-default bg-elevated/60 shadow-[0_3px_0_0_var(--ui-border-accented)] active:shadow-none' },
        { variant: ['soft', 'ghost', 'link'], class: 'active:translate-y-0' },
        { variant: 'soft', class: 'active:scale-[0.98]' }
      ]
    },

    card: {
      slots: {
        root: 'rounded-2xl',
        header: 'p-4 sm:px-6',
        title: 'font-extrabold text-base',
        body: 'p-4 sm:p-6'
      },
      variants: {
        variant: {
          outline: { root: 'ring-[1.5px] ring-default shadow-[0_3px_0_0_var(--ui-border)]' },
          subtle: { root: 'bg-elevated/50 ring-[1.5px] ring-default' },
          soft: { root: 'bg-elevated/60' }
        }
      }
    },
    pageCard: {
      slots: {
        root: 'rounded-2xl',
        title: 'font-extrabold text-highlighted',
        leadingIcon: 'size-6'
      },
      compoundVariants: [
        { variant: 'outline', class: { root: 'ring-[1.5px] shadow-[0_3px_0_0_var(--ui-border)]' } },
        { variant: 'subtle', class: { root: 'ring-[1.5px] bg-elevated/50' } },
        { variant: 'soft', class: { root: 'bg-elevated/60' } }
      ]
    },
    authForm: {
      slots: { title: 'text-2xl font-extrabold', description: 'text-base', leading: 'mb-2' }
    },
    pageFeature: {
      slots: {
        leading: 'size-11 shrink-0 rounded-xl bg-primary/10 ring-[1.5px] ring-primary/20',
        leadingIcon: 'size-5',
        title: 'font-bold'
      },
      variants: {
        orientation: {
          horizontal: { root: 'items-center gap-3.5', leading: 'p-0' },
          vertical: { leading: 'mb-3' }
        }
      }
    },

    input: {
      slots: { base: 'rounded-xl font-medium' },
      variants: {
        size: {
          sm: { base: 'px-3 py-1.5 text-sm/5' },
          md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' },
          lg: { base: 'px-4 py-3 text-base/5' },
          xl: { base: 'px-4 py-3.5 text-base/6' }
        },
        variant: {
          outline: 'ring-[1.5px] ring-accented hover:ring-(--ui-text-dimmed)/60',
          subtle: 'ring-[1.5px] ring-accented'
        }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: 'focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-4 focus-visible:outline-primary/15' }
      ]
    },
    textarea: {
      slots: { base: 'rounded-xl font-medium' },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/6' } },
        variant: { outline: 'ring-[1.5px] ring-accented' }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: 'focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-4 focus-visible:outline-primary/15' }
      ]
    },
    inputNumber: {
      slots: { base: 'rounded-xl font-semibold' },
      variants: {
        size: { md: { base: 'py-2.5 text-[0.95rem]/5' } },
        variant: { outline: 'ring-[1.5px] ring-accented' }
      }
    },
    select: {
      slots: {
        base: 'rounded-xl font-medium',
        content: 'rounded-xl ring-[1.5px] shadow-[0_12px_32px_-12px_rgb(15_37_71/0.28)]',
        item: 'rounded-lg font-medium'
      },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' } },
        variant: { outline: 'ring-[1.5px] ring-accented' }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: 'focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-4 focus-visible:outline-primary/15' }
      ]
    },
    selectMenu: {
      slots: {
        base: 'rounded-xl font-medium',
        content: 'rounded-xl ring-[1.5px] shadow-[0_12px_32px_-12px_rgb(15_37_71/0.28)]',
        item: 'rounded-lg font-medium'
      },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' } },
        variant: { outline: 'ring-[1.5px] ring-accented' }
      }
    },
    formField: {
      slots: { label: 'font-semibold text-highlighted', help: 'mt-1.5 text-muted', error: 'mt-1.5 font-medium' }
    },

    tabs: {
      slots: {
        trigger: 'font-bold rounded-xl'
      },
      variants: {
        variant: {
          pill: {
            list: 'bg-transparent rounded-none p-0 gap-2 flex-wrap',
            trigger: 'grow-0 px-4 ring-[1.5px] ring-default bg-default shadow-[0_2px_0_0_var(--ui-border)] data-[state=active]:shadow-none hover:data-[state=inactive]:bg-elevated/60',
            indicator: 'hidden'
          }
        }
      },
      compoundVariants: [
        { variant: 'pill', color: 'primary', class: { trigger: 'data-[state=active]:text-primary data-[state=active]:bg-primary/8 data-[state=active]:ring-primary/45' } },
        { variant: 'pill', color: 'success', class: { trigger: 'data-[state=active]:text-success data-[state=active]:bg-success/10 data-[state=active]:ring-success/50' } },
        { variant: 'pill', color: 'neutral', class: { trigger: 'data-[state=active]:text-highlighted data-[state=active]:bg-elevated data-[state=active]:ring-accented' } }
      ]
    },

    badge: {
      slots: { base: 'font-bold rounded-lg' },
      variants: {
        size: {
          md: { base: 'px-2 py-0.5' },
          lg: { base: 'px-2.5 py-1' },
          xl: { base: 'px-3 py-1.5 rounded-xl' }
        }
      }
    },
    chip: {
      slots: { base: 'font-bold ring-2' }
    },
    avatar: {
      slots: { fallback: 'font-bold' }
    },

    navigationMenu: {
      slots: {
        link: 'font-semibold rounded-xl before:rounded-xl',
        linkLeadingIcon: 'size-5',
        childLink: 'rounded-lg before:rounded-lg'
      }
    },
    dashboardSidebar: {
      slots: { body: 'gap-3' }
    },
    dashboardNavbar: {
      slots: { title: 'font-extrabold text-[1.05rem]' }
    },
    dashboardPanel: {
      // Room for the student tab bar on phones.
      slots: { body: 'max-lg:pb-24' }
    },

    modal: {
      slots: {
        overlay: 'bg-ink/55',
        content: 'sm:rounded-3xl ring-[1.5px] ring-default shadow-[0_24px_60px_-20px_rgb(15_37_71/0.45)] divide-y-0',
        header: 'pt-6 pb-2 sm:px-7',
        body: 'sm:px-7',
        footer: 'pb-6 sm:px-7',
        title: 'text-lg font-extrabold'
      }
    },
    slideover: {
      slots: { overlay: 'bg-ink/45', title: 'font-extrabold' }
    },
    dropdownMenu: {
      slots: {
        content: 'rounded-xl ring-[1.5px] shadow-[0_12px_32px_-12px_rgb(15_37_71/0.28)]',
        item: 'font-medium before:rounded-lg',
        label: 'font-bold'
      }
    },
    popover: {
      slots: { content: 'rounded-2xl ring-[1.5px] shadow-[0_12px_32px_-12px_rgb(15_37_71/0.28)]' }
    },
    tooltip: {
      slots: { content: 'rounded-lg bg-inverted text-inverted ring-0 font-semibold h-7 px-2.5' }
    },
    toast: {
      slots: {
        root: 'rounded-2xl ring-[1.5px] shadow-[0_16px_40px_-16px_rgb(15_37_71/0.4)]',
        title: 'font-bold'
      }
    },
    alert: {
      slots: { root: 'rounded-2xl', title: 'font-bold' },
      compoundVariants: [
        { variant: 'subtle', class: { root: 'ring-[1.5px]' } }
      ]
    },
    empty: {
      slots: { root: 'rounded-2xl', title: 'font-bold' }
    },

    table: {
      slots: {
        th: 'text-xs font-bold text-muted py-3 bg-elevated/50 first:rounded-s-xl last:rounded-e-xl',
        td: 'text-default',
        separator: 'hidden'
      }
    },
    pagination: {
      slots: { list: 'gap-1.5' }
    },

    progress: {
      slots: {
        base: 'bg-accented/70',
        indicator: 'shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.12)]'
      }
    },
    slider: {
      slots: {
        thumb: 'bg-default ring-[3px] shadow-[0_2px_0_0_color-mix(in_oklab,var(--ui-primary),black_30%)]'
      }
    },
    switch: {
      slots: {
        thumb: 'shadow-[0_1px_2px_rgb(0_0_0/0.25)]',
        label: 'font-semibold'
      }
    },
    checkbox: {
      slots: { base: 'rounded-md ring-[1.5px]', label: 'font-semibold' }
    },
    radioGroup: {
      slots: { base: 'ring-[1.5px]', label: 'font-semibold' },
      compoundVariants: [
        { variant: 'card', class: { item: 'rounded-xl border-2 shadow-[0_3px_0_0_var(--ui-border)] has-data-[state=checked]:shadow-[0_3px_0_0_var(--ui-color-primary-300)] transition-[box-shadow,border-color,background-color]' } }
      ]
    },
    checkboxGroup: {
      compoundVariants: [
        { variant: 'card', class: { item: 'rounded-xl border-2 shadow-[0_3px_0_0_var(--ui-border)] has-data-[state=checked]:shadow-[0_3px_0_0_var(--ui-color-primary-300)]' } }
      ]
    },
    stepper: {
      slots: { title: 'font-bold' }
    },
    accordion: {
      slots: { label: 'font-bold text-base', trigger: 'py-4' }
    },
    separator: {
      slots: { label: 'font-semibold text-muted' }
    }
  }
})
