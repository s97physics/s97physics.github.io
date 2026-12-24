import styles from './Home.module.css'

// Vật ném xiên (bỏ qua lực cản), chụp ở 9 thời điểm cách đều nhau: t = 0, 1, …, 8.
//   x = VX·t          → cách đều theo phương ngang
//   y = K·t·(8 − t)   → parabol, chạm đất lúc t = 8
//   vận tốc = (VX, K·(8 − 2t)): thành phần ngang không đổi, tại đỉnh chỉ còn thành phần ngang
const VX = 45
const K = 8
const X0 = 30
const GROUND = 170
const ARROW = 0.6

const frames = Array.from({ length: 9 }, (_, t) => ({
  t,
  x: X0 + VX * t,
  y: GROUND - K * t * (8 - t),
  dx: VX * ARROW,
  dy: -K * (8 - 2 * t) * ARROW,
}))

export default function Projectile({ caption = true }) {
  return (
    <figure className={styles.figure}>
      <svg viewBox="0 0 440 220" aria-hidden="true">
        <defs>
          <pattern id="graph-paper" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" className={styles.gridLine} />
          </pattern>
          <marker id="arrow-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 8 4 0 8z" className={styles.arrowHead} />
          </marker>
        </defs>
        <rect width="440" height="220" fill="url(#graph-paper)" />
        {frames
          .filter(({ t }) => t % 2 === 0)
          .map(({ t, x, y, dx, dy }) => (
            <line
              key={t}
              x1={x}
              y1={y}
              x2={x + dx}
              y2={y + dy}
              className={styles.arrow}
              markerEnd="url(#arrow-head)"
            />
          ))}
        {frames.map(({ t, x, y }) => (
          <circle key={t} cx={x} cy={y} r="6.5" className={styles.ball} />
        ))}
      </svg>
      {caption && (
        <figcaption>
          Vật ném xiên, chụp ở những khoảng thời gian bằng nhau. Mũi tên là vận tốc.
        </figcaption>
      )}
    </figure>
  )
}
