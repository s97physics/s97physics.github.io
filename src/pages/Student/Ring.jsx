import styles from './Dashboard.module.css'

const LENGTH = 2 * Math.PI * 45

// Vòng tròn tiến độ. value: phần đã đạt, từ 0 đến 1; null khi chưa có dữ liệu (chỉ hiện vòng nền).
export default function Ring({ label, value, text }) {
  const empty = value === null
  return (
    <div className={styles.ring}>
      <div className={styles.dial}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="45" className={styles.track} />
          {value > 0 && (
            <circle
              cx="50"
              cy="50"
              r="45"
              className={styles.progress}
              strokeDasharray={`${LENGTH * value} ${LENGTH}`}
            />
          )}
        </svg>
        <span className={empty ? styles.noValue : styles.value}>{empty ? 'Chưa có' : text}</span>
      </div>
      <strong>{label}</strong>
    </div>
  )
}
