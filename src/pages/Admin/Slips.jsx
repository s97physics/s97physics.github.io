import { useEffect } from 'react'
import styles from './Slips.module.css'

const SITE = 's97physics.github.io'

export function SlipList({ slips }) {
  return (
    <ul className={styles.slips}>
      {slips.map(({ id, name, className, code, pin }) => (
        <li key={id}>
          <p className={styles.site}>{SITE}</p>
          <p className={styles.student}>
            <strong>{name}</strong>
            <span>Lớp {className}</span>
          </p>
          <dl>
            <div>
              <dt>Mã học sinh</dt>
              <dd>{code}</dd>
            </div>
            <div>
              <dt>PIN</dt>
              <dd>{pin}</dd>
            </div>
          </dl>
          <p className={styles.note}>Không cho người khác xem PIN. Quên PIN thì báo giáo viên.</p>
        </li>
      ))}
    </ul>
  )
}

// PIN vừa cấp, chỉ nằm trong bộ nhớ của trang. Phiếu trên màn hình giống hệt phiếu in ra.
export default function Slips({ slips, onPrint, onClear }) {
  useEffect(() => {
    if (!slips.length) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [slips.length])

  if (!slips.length) return null
  return (
    <section className={styles.panel} aria-label="Phiếu đăng nhập">
      <div className={styles.head}>
        <div>
          <h2>{slips.length} phiếu đăng nhập chờ in</h2>
          <p>PIN chỉ hiện lần này. Hãy in, hoặc lưu thành PDF, trước khi đóng trang hay đăng xuất.</p>
        </div>
        <div className="button-row">
          <button type="button" className="button" onClick={onPrint}>
            In phiếu
          </button>
          <button type="button" className="button button-secondary" onClick={onClear}>
            Đã in xong, ẩn PIN
          </button>
        </div>
      </div>
      <SlipList slips={slips} />
    </section>
  )
}
