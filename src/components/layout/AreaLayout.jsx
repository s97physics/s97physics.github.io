import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Brand from '../common/Brand.jsx'
import Icon from '../common/Icon.jsx'
import styles from './AreaLayout.module.css'

// Khung dùng chung cho khu học sinh và khu quản trị; mỗi khu tự truyền menu của mình.
export default function AreaLayout({ label, links }) {
  const { access, logout } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const name = access.fullName || access.studentCode || label
  // Tên Việt Nam: chữ cái đầu của từ cuối cùng.
  const initial = name.trim().split(/\s+/).at(-1).charAt(0).toUpperCase()

  async function handleLogout() {
    setLeaving(true)
    await logout()
  }

  return (
    <div className={styles.area}>
      <div className={styles.brand}>
        <Brand />
      </div>
      <nav className={styles.nav} aria-label={label}>
        {links.map(({ to, text, icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon name={icon} />
            {text}
          </NavLink>
        ))}
      </nav>
      <header className={styles.header}>
        <span className={styles.avatar} aria-hidden="true">
          {initial}
        </span>
        <span className={styles.user}>{name}</span>
        <button
          type="button"
          className="button button-secondary"
          onClick={handleLogout}
          disabled={leaving}
        >
          {leaving ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </button>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
