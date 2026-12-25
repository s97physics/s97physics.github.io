import { useEffect, useRef, useState } from 'react'
import styles from './HoopGame.module.css'

// Ném bóng rổ: chuyển động ném xiên, bỏ qua lực cản không khí. Đơn vị: m, s, m/s.
//   x = v·cosα·t        y = Y0 + v·sinα·t − g·t²/2
const G = 9.8
const Y0 = 2 // độ cao lúc bóng rời tay
const HOOP = { x: 4.6, y: 3.05 } // vạch ném phạt và độ cao vành rổ
const RIM = 0.23 // bán kính vành
const TOLERANCE = 0.2 // tâm bóng lệch tâm vành không quá mức này thì tính là vào
const BALL = 0.17
const STROBE = 0.1 // cứ 0,1 s ghi lại một vị trí

// Đổi mét sang tọa độ hình vẽ.
const SCALE = 52
const GROUND = 306
const px = (x) => 56 + x * SCALE
const py = (y) => GROUND - y * SCALE

function getFlight(angle, speed) {
  const rad = (angle * Math.PI) / 180
  const vx = speed * Math.cos(rad)
  const vy = speed * Math.sin(rad)
  // Thời điểm bóng đi xuống qua độ cao y; NaN nếu không lên tới.
  const timeDownTo = (y) => (vy + Math.sqrt(vy * vy - 2 * G * (y - Y0))) / G
  const tRim = timeDownTo(HOOP.y)
  const gap = vx * tRim - HOOP.x
  const hit = Math.abs(gap) <= TOLERANCE
  return {
    vx,
    vy,
    gap,
    hit,
    end: timeDownTo(BALL),
    // Vào rổ thì lưới giữ bóng lại, bóng rơi thẳng xuống.
    at: (t) => ({ x: vx * (hit ? Math.min(t, tRim) : t), y: Y0 + vy * t - (G * t * t) / 2 }),
  }
}

function getMessage({ gap, hit }) {
  if (hit) return 'Vào rổ! Thử một góc khác xem có vào được nữa không.'
  if (Number.isNaN(gap)) return 'Bóng chưa lên tới vành rổ. Tăng tốc độ hoặc góc ném.'
  const distance = Math.abs(gap).toFixed(1).replace('.', ',')
  return gap < 0
    ? `Bóng rơi trước tâm rổ ${distance} m. Tăng tốc độ thêm chút.`
    : `Bóng bay quá tâm rổ ${distance} m. Giảm tốc độ một chút.`
}

export default function HoopGame() {
  const [angle, setAngle] = useState(50)
  const [speed, setSpeed] = useState(7)
  const [time, setTime] = useState(0)
  const [phase, setPhase] = useState('aim') // aim → fly → done
  const [score, setScore] = useState({ hits: 0, shots: 0 })
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const flight = getFlight(angle, speed)
  const ball = flight.at(time)
  const dots = Array.from({ length: Math.floor(time / STROBE + 1e-6) + 1 }, (_, i) =>
    flight.at(i * STROBE),
  )

  function aim(setValue, event) {
    cancelAnimationFrame(frame.current)
    setValue(Number(event.target.value))
    setTime(0)
    setPhase('aim')
  }

  function finish() {
    setTime(flight.end)
    setPhase('done')
    setScore(({ hits, shots }) => ({ hits: hits + (flight.hit ? 1 : 0), shots: shots + 1 }))
  }

  function shoot() {
    if (phase === 'fly') return
    // Bấm hai lần trước khi React kịp vẽ lại: bỏ lượt cũ, mỗi lúc chỉ một quả bóng bay.
    cancelAnimationFrame(frame.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    setPhase('fly')
    let start
    const step = (now) => {
      start ??= now
      const t = (now - start) / 1000
      if (t >= flight.end) {
        finish()
        return
      }
      setTime(t)
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <div className={styles.game}>
      <svg viewBox="0 0 440 320" className={styles.court} aria-hidden="true">
        <defs>
          <marker id="aim-head" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 8 4 0 8z" className={styles.aimHead} />
          </marker>
        </defs>
        <rect y={GROUND} width="440" height="14" className={styles.floor} />

        {/* Cột và vành rổ */}
        <path
          d={`M${px(HOOP.x) + 52} ${GROUND}V${py(HOOP.y)}H${px(HOOP.x + RIM)}`}
          className={styles.pole}
        />
        <path
          d={`M${px(HOOP.x - RIM)} ${py(HOOP.y)}l5 30h14l5 -30M${px(HOOP.x - RIM) + 3} ${py(HOOP.y) + 14}h18`}
          className={styles.net}
        />

        {/* Người ném */}
        <g className={styles.player}>
          <path d={`M24 ${GROUND - 34}l-5 32M34 ${GROUND - 34}l5 32`} className={styles.legs} />
          <rect x="17" y={GROUND - 70} width="24" height="40" rx="10" className={styles.shirt} />
          <circle cx="29" cy={GROUND - 84} r="12" className={styles.head} />
          <path d={`M34 ${GROUND - 62}L${px(0) - 5} ${py(Y0) + 8}`} className={styles.arm} />
        </g>

        {phase === 'aim' && (
          <line
            x1={px(0)}
            y1={py(Y0)}
            x2={px(0) + flight.vx * 9}
            y2={py(Y0) - flight.vy * 9}
            className={styles.aim}
            markerEnd="url(#aim-head)"
          />
        )}
        {phase !== 'aim' &&
          dots.map(({ x, y }, i) => (
            <circle key={i} cx={px(x)} cy={py(y)} r="3.5" className={styles.dot} />
          ))}
        <circle cx={px(ball.x)} cy={py(ball.y)} r={BALL * SCALE} className={styles.ball} />
        <path
          d={`M${px(HOOP.x - RIM)} ${py(HOOP.y)}H${px(HOOP.x + RIM)}`}
          className={styles.rim}
        />
      </svg>

      <div className={styles.controls}>
        <label>
          <span>
            Góc ném <output>{angle}°</output>
          </span>
          <input
            type="range"
            min="35"
            max="70"
            value={angle}
            aria-valuetext={`${angle} độ`}
            onChange={(event) => aim(setAngle, event)}
          />
        </label>
        <label>
          <span>
            Tốc độ <output>{speed.toFixed(1).replace('.', ',')} m/s</output>
          </span>
          <input
            type="range"
            min="6"
            max="9"
            step="0.1"
            value={speed}
            aria-valuetext={`${speed.toFixed(1).replace('.', ',')} mét trên giây`}
            onChange={(event) => aim(setSpeed, event)}
          />
        </label>
        <button type="button" className="button" onClick={shoot}>
          Ném bóng
        </button>
      </div>

      <div className={styles.result}>
        <p role="status">
          {phase === 'aim' && 'Chỉnh góc và tốc độ để đưa bóng vào rổ.'}
          {phase === 'fly' && 'Bóng đang bay…'}
          {phase === 'done' && getMessage(flight)}
        </p>
        <span className={styles.score}>
          Vào {score.hits}/{score.shots}
        </span>
      </div>
      <p className={styles.note}>
        Bỏ qua lực cản không khí. Các chấm cách nhau 0,1 giây.
      </p>
    </div>
  )
}
