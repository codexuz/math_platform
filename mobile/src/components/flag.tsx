/** Small flags for the languages (and +998), as on the website; a hairline keeps white stripes visible. */
import { View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import type { Locale } from '@/lib/i18n'

export function Flag({ code }: { code: Locale }) {
  return (
    <View className="h-4 w-6 shrink-0 overflow-hidden rounded-[3px]" aria-hidden>
      {code === 'uz' && (
        <Svg width={24} height={16} viewBox="0 0 30 20">
          <Rect width={30} height={20} fill="#fff" />
          <Rect width={30} height={6.4} fill="#0099b5" />
          <Rect y={6.4} width={30} height={0.5} fill="#ce1126" />
          <Rect y={13.1} width={30} height={0.5} fill="#ce1126" />
          <Rect y={13.6} width={30} height={6.4} fill="#1eb53a" />
          <Circle cx={4.6} cy={3.3} r={2.3} fill="#fff" />
          <Circle cx={5.5} cy={3.3} r={2.1} fill="#0099b5" />
        </Svg>
      )}
      {code === 'ru' && (
        <Svg width={24} height={16} viewBox="0 0 30 20">
          <Rect width={30} height={20} fill="#fff" />
          <Rect y={6.67} width={30} height={6.67} fill="#0039a6" />
          <Rect y={13.33} width={30} height={6.67} fill="#d52b1e" />
        </Svg>
      )}
      {code === 'en' && (
        <Svg width={24} height={16} viewBox="7.5 0 45 30">
          <Rect width={60} height={30} fill="#012169" />
          <Path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth={6} />
          <Path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" strokeWidth={2} />
          <Path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth={10} />
          <Path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth={6} />
        </Svg>
      )}
      <View className="absolute inset-0 rounded-[3px] border border-black/15" />
    </View>
  )
}
