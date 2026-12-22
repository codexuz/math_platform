/** The Bötaloğim mascots and pictures, the same artwork as the website. */
import { Image } from 'expo-image'

export const ART = {
  logo: require('../../assets/img/logo.webp'),
  mascot: require('../../assets/img/mascot.webp'),
  cheer: require('../../assets/img/mascot-cheer.webp'),
  think: require('../../assets/img/mascot-think.webp'),
  wave: require('../../assets/img/mascot-wave.webp'),
  fire: require('../../assets/img/mascot-fire.webp'),
  trophy: require('../../assets/img/mascot-trophy.webp'),
  oops: require('../../assets/img/mascot-oops.webp'),
  flag: require('../../assets/img/mascot-flag.webp'),
  read: require('../../assets/img/mascot-read.webp'),
  coin: require('../../assets/img/coin.webp'),
  empty: require('../../assets/img/empty.webp'),
  pm: require('../../assets/img/school-pm.webp'),
  ax: require('../../assets/img/school-ax.webp'),
  mu: require('../../assets/img/school-mu.webp'),
} as const
export type Art = keyof typeof ART

export function Mascot({ name, size = 96, className }: { name: Art, size?: number, className?: string }) {
  return <Image source={ART[name]} style={{ width: size, height: size }} contentFit="contain" className={className} accessibilityIgnoresInvertColors />
}
