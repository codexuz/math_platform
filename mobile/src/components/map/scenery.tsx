/** Small things growing on an island: a palm, a bush, a rock, a tent and flowers. Drawn around 0,0. */
import { Circle, Ellipse, G, Path } from 'react-native-svg'

export interface Greens { leaf: string, leafDark: string, trunk: string, rock: string, rockLight: string, pop: string, popLight: string, shadow: string }

export function Scenery({ kind, x, y, c, flip }: { kind: number, x: number, y: number, c: Greens, flip: boolean }) {
  return (
    <G transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -1 : 1} 1)`}>
      {THINGS[kind % THINGS.length]!(c)}
    </G>
  )
}

const THINGS: ((c: Greens) => React.ReactNode)[] = [
  // Palm
  c => (
    <G>
      <Ellipse cx={2} cy={26} rx={17} ry={5} fill={c.shadow} />
      <Path d="M-3 26C-3 8 2-4 8-12l6 3C8 2 5 12 5 26z" fill={c.trunk} />
      <Path d="M11-12C2-26-14-24-22-12c12-5 22-4 33 0z" fill={c.leafDark} />
      <Path d="M11-12C6-30-6-36-18-32c12 2 20 9 29 20z" fill={c.leaf} />
      <Path d="M11-12c0-18 10-26 22-26-9 6-14 14-22 26z" fill={c.leafDark} />
      <Path d="M11-12c12-10 24-8 30 4-11-5-19-6-30-4z" fill={c.leaf} />
      <Circle cx={8} cy={-7} r={3.6} fill={c.trunk} /><Circle cx={15} cy={-6} r={3.6} fill={c.trunk} />
    </G>
  ),
  // Bush with berries
  c => (
    <G>
      <Ellipse cx={0} cy={15} rx={26} ry={5} fill={c.shadow} />
      <Circle cx={-13} cy={5} r={11} fill={c.leafDark} /><Circle cx={13} cy={5} r={11} fill={c.leafDark} /><Circle cx={0} cy={-2} r={15} fill={c.leaf} />
      <Circle cx={-5} cy={-4} r={2.6} fill={c.pop} /><Circle cx={6} cy={1} r={2.6} fill={c.pop} /><Circle cx={-14} cy={6} r={2.6} fill={c.pop} />
    </G>
  ),
  // Rocks
  c => (
    <G>
      <Ellipse cx={1} cy={15} rx={25} ry={5} fill={c.shadow} />
      <Path d="M-22 15l5-19L-4-14 9 0l5 15z" fill={c.rock} /><Path d="M-17-4L-4-14l3 9-9 5z" fill={c.rockLight} />
      <Path d="M8 15l3-10 8-3 7 13z" fill={c.rock} /><Path d="M11 5l8-3 1 5-6 2z" fill={c.rockLight} />
    </G>
  ),
  // Tent
  c => (
    <G>
      <Ellipse cx={0} cy={19} rx={31} ry={5} fill={c.shadow} />
      <Path d="M-28 18L0-22l28 40z" fill={c.pop} /><Path d="M-10 18L0-22l28 40z" fill={c.popLight} /><Path d="M-8 18L0-2 8 18z" fill={c.trunk} />
      <Path d="M0-22v-8l9 4-9 4" fill={c.leafDark} />
    </G>
  ),
  // Flowers
  c => (
    <G>
      {[[-14, 6], [0, -3], [13, 8]].map(([x, y], i) => (
        <G key={i} transform={`translate(${x} ${y})`}>
          <Path d="M-1 3h2v12h-2z" fill={c.leafDark} />
          {[0, 72, 144, 216, 288].map(a => <Circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4.2} cy={Math.sin((a * Math.PI) / 180) * 4.2} r={3.4} fill={i === 1 ? c.popLight : c.pop} />)}
          <Circle r={2.6} fill="#ffffff" />
        </G>
      ))}
    </G>
  )
]
