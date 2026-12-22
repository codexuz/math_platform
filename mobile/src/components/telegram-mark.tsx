/** Telegram's blue sign, for the button that signs in with it. */
import Svg, { Circle, Path } from 'react-native-svg'

export function TelegramMark({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={12} fill="#1877b8" />
      <Path d="M17.2 7.2 5.6 11.7c-.6.2-.6.7-.1.9l2.9.9 1.1 3.5c.1.4.6.5.9.2l1.6-1.5 3 2.2c.4.3.9.1 1-.4l2-9.5c.1-.6-.3-1-.8-.8zM9.4 13.2l5.5-3.5c.2-.1.4.1.2.3l-4.5 4.1-.2 1.9z" fill="#ffffff" />
    </Svg>
  )
}
