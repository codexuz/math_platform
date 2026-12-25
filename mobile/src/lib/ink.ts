/** Colours for icons, which take a value and not a class; brighter in the dark, like the text beside them. */
import { useColorScheme } from 'react-native'

const LIGHT = { background: '#ffffff', text: '#16112b', danger: '#e11d48', primary: '#7c3aed', muted: '#6b6880', success: '#05804a', flame: '#c2410c' }
const DARK: typeof LIGHT = { background: '#120f1e', text: '#fafafc', danger: '#f43f5e', primary: '#a78bfa', muted: '#a8a3be', success: '#34d38c', flame: '#fb923c' }
export const useInk = () => (useColorScheme() === 'dark' ? DARK : LIGHT)
