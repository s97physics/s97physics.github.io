import { useLoad } from '../../hooks/useLoad.js'
import { listNotices } from '../../services/notifications.js'
import styles from './Notices.module.css'

const day = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' })

// Thông báo của giáo viên. Chưa có tin hoặc không tải được thì không hiện gì.
export default function Notices() {
  const { data } = useLoad(listNotices)
  if (!data?.length) return null
  return (
    <section className="section">
      <h2>Thông báo</h2>
      <ul className={styles.notices}>
        {data.map(({ id, title, body, published_at }) => (
          <li key={id}>
            <h3>{title}</h3>
            <time dateTime={published_at}>{day.format(new Date(published_at))}</time>
            {body && <p>{body}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
