/**
 * The language menu, as on the website: the current flag and code, and each language by its own name.
 * A signed-in account keeps the choice (`save`); `onBrand` is white, for the violet welcome pages.
 */
import { Pressable, useColorScheme } from 'react-native'
import { Check, ChevronDown } from 'lucide-react-native'
import { Menu, MenuItem, MenuItemLabel } from '@/components/ui/menu'
import { Text } from '@/components/ui/text'
import { Flag } from '@/components/flag'
import { LOCALES, useI18n, type Locale } from '@/lib/i18n'
import { api } from '@/lib/api'

export function LanguageSwitch({ save = false, onBrand = false }: { save?: boolean, onBrand?: boolean }) {
  const { t, locale, setLocale } = useI18n()
  const dark = useColorScheme() === 'dark'

  function choose(code: Locale) {
    if (code === locale) return
    setLocale(code)
    if (save) void api('/api/me', { method: 'PATCH', body: { locale: code } }).catch(() => {})
  }
  return (
    <Menu
      placement="bottom right"
      offset={6}
      selectionMode="single"
      selectedKeys={new Set([locale])}
      className="rounded-2xl p-1.5 shadow-lg"
      trigger={props => (
        <Pressable
          {...props}
          accessibilityRole="button"
          accessibilityLabel={`${t('nav.language')}: ${LOCALES.find(l => l.code === locale)!.label}`}
          className={`min-h-11 flex-row items-center gap-2 rounded-xl px-3 ${onBrand ? 'active:bg-white/15' : 'active:bg-muted'}`}
          testID="language"
        >
          <Flag code={locale} />
          <Text className={`font-body-bold text-sm ${onBrand ? 'text-white' : 'text-foreground'}`}>{locale.toUpperCase()}</Text>
          <ChevronDown size={16} color={onBrand ? '#ffffff' : '#8a869c'} />
        </Pressable>
      )}
    >
      {LOCALES.map(l => (
        <MenuItem key={l.code} textValue={l.label} onPress={() => choose(l.code)} className="min-h-12 gap-3 rounded-xl px-3" testID={`language-${l.code}`}>
          <Flag code={l.code} />
          <MenuItemLabel className={`flex-1 text-base ${l.code === locale ? 'font-body-bold' : 'font-body-medium'}`}>{l.label}</MenuItemLabel>
          {l.code === locale && <Check size={18} color={dark ? '#a78bfa' : '#7c3aed'} />}
        </MenuItem>
      ))}
    </Menu>
  )
}
