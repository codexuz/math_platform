/** A level star, drawn so it can be earned or empty at any size. */
import Svg, { Path } from 'react-native-svg'

export function Star({ size, on, empty = '#d9d6e6' }: { size: number, on: boolean, empty?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 1.8l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.4l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"
        fill={on ? '#f5b400' : empty} stroke={on ? '#c98a00' : empty} strokeWidth={1.2} strokeLinejoin="round"
      />
    </Svg>
  )
}
