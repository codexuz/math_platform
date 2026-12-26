/**
 * One step of the path: a flat block seen from a corner, with its icon on top. Its colour
 * says what it is (violet to play, green done, amber a checkpoint, grey locked) and it sinks when
 * pressed. Two pictures and nothing else: a long path has hundreds of these.
 */
import { Image, StyleSheet, View } from 'react-native'
import { BLOCK, type Tone } from '@site/shared/look'
import { BLOCKS, BLOCKS_DARK, ICONS, type IconName } from './pictures'

export function Block({ tone, icon, dark, pressed }: { tone: Tone, icon: IconName, dark: boolean, pressed: boolean }) {
  const icons: { open: number, locked?: number, lockedDark?: number, checkLocked?: number, checkLockedDark?: number } = ICONS[icon]
  const own = tone === 'locked' ? icons[dark ? 'lockedDark' : 'locked'] : tone === 'checkLocked' ? icons[dark ? 'checkLockedDark' : 'checkLocked'] : undefined
  return (
    <View style={styles.block}>
      <Image source={(dark ? BLOCKS_DARK : BLOCKS)[tone][pressed ? 'down' : 'up']} style={styles.block} fadeDuration={0} accessibilityIgnoresInvertColors />
      <Image source={own ?? icons.open} style={[styles.icon, pressed && styles.down]} fadeDuration={0} accessibilityIgnoresInvertColors />
    </View>
  )
}

const styles = StyleSheet.create({
  block: { width: BLOCK, height: BLOCK },
  icon: { position: 'absolute', left: 34, top: 21.6, width: 36, height: 28.8 },
  down: { top: 28.6 }
})
