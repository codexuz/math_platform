/** Colours for icons, which take a value and not a class; brighter in the dark, like the text beside them. */
import { useColorScheme } from 'react-native'

const LIGHT = { primary: '#7c3aed', muted: '#6b6880', success: '#05804a', flame: '#c2410c' }
const DARK: typeof LIGHT = { primary: '#a78bfa', muted: '#a8a3be', success: '#34d38c', flame: '#fb923c' }
export const useInk = () => (useColorScheme() === 'dark' ? DARK : LIGHT)
