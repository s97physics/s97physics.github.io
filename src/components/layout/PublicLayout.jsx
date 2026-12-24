import { Link, NavLink, Outlet, useMatch } from 'react-router'
import { grades, site } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import Brand from '../common/Brand.jsx'
import styles from './PublicLayout.module.css'

export default function PublicLayout() {
  const { access } = useAuth()
  const onLoginPage = useMatch('/login')

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.bar}`}>
          <Brand />
          <nav className={styles.nav} aria-label="Điều hướng chính">
            {grades.map(({ grade }) => (
              <NavLink key={grade} to={`/courses/${grade}`}>
                Lớp {grade}
              </NavLink>
            ))}
            <NavLink to="/lectures">Bài giảng</NavLink>
            <NavLink to="/review">
              Ôn tập<span className={styles.wideOnly}>&nbsp;kiểm tra</span>
            </NavLink>
          </nav>
          {access && (
            <Link className="button" to={access.role === 'admin' ? '/admin' : '/student'}>
              {access.role === 'admin' ? 'Quản trị' : 'Góc học tập'}
            </Link>
          )}
          {!access && !onLoginPage && (
            <Link className="button" to="/login">
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerRow}`}>
          <span>© 2026 {site.name}</span>
          <span>Quên mã học sinh hoặc PIN? Hãy liên hệ giáo viên.</span>
        </div>
      </footer>
    </>
  )
}
