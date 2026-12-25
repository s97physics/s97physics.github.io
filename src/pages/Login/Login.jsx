import { useRef, useState } from 'react'
import { Navigate } from 'react-router'
import GradeArt from '../../components/common/GradeArt.jsx'
import { grades } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import styles from './Login.module.css'

const ROLES = [
  { id: 'student', text: 'Học sinh' },
  { id: 'teacher', text: 'Giáo viên' },
]

export default function Login() {
  const { status, access, notice, configured, loginStudent, loginTeacher } = useAuth()
  const [role, setRole] = useState('student')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [pinVisible, setPinVisible] = useState(false)
  // Khóa ngay lập tức, không đợi React vẽ lại nút: bấm nhanh hai lần vẫn chỉ gửi một yêu cầu.
  const locked = useRef(false)

  if (access) return <Navigate to={access.role === 'admin' ? '/admin' : '/student'} replace />

  const isStudent = role === 'student'

  async function handleSubmit(event) {
    event.preventDefault()
    if (locked.current) return
    const form = new FormData(event.currentTarget)
    const code = form.get('code')?.trim().toUpperCase()
    const pin = form.get('pin')?.trim()
    if (isStudent && !/^\d{8}$/.test(pin)) {
      setError('PIN gồm đúng 8 chữ số.')
      return
    }

    locked.current = true
    setSending(true)
    setError('')
    try {
      const result = isStudent
        ? await loginStudent(code, pin)
        : await loginTeacher(form.get('email').trim(), form.get('password'))
      if (result.message) setError(result.message)
    } finally {
      locked.current = false
      setSending(false)
    }
  }

  function changeRole(next) {
    setRole(next)
    setPinVisible(false)
    setError('')
  }

  const disabled = sending || !configured || status === 'loading'

  return (
    <div className={styles.layout}>
      <div className={styles.art} aria-hidden="true">
        {grades.map(({ grade }) => (
          <div key={grade} data-grade={grade}>
            <GradeArt grade={grade} />
          </div>
        ))}
      </div>
      <div className={`card ${styles.box}`}>
        <h1>Đăng nhập</h1>

        <div className={styles.roles} role="group" aria-label="Bạn là">
          {ROLES.map(({ id, text }) => (
            <button
              key={id}
              type="button"
              aria-pressed={role === id}
              disabled={sending}
              onClick={() => changeRole(id)}
            >
              {text}
            </button>
          ))}
        </div>

        {!configured && (
          <p className="notice">Chức năng đăng nhập chưa được cấu hình trên bản này.</p>
        )}
        {notice && !error && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        <form key={role} className={styles.form} onSubmit={handleSubmit} aria-busy={sending}>
          {isStudent ? (
            <>
              <label>
                Mã học sinh
                <input
                  name="code"
                  required
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck="false"
                  placeholder="Ví dụ: HS10001"
                />
              </label>
              <div className={styles.field}>
                <label htmlFor="pin">PIN (8 chữ số)</label>
                <div className={styles.pinRow}>
                  <input
                    id="pin"
                    name="pin"
                    type={pinVisible ? 'text' : 'password'}
                    required
                    inputMode="numeric"
                    maxLength={8}
                    autoComplete="off"
                  />
                  <button type="button" onClick={() => setPinVisible(!pinVisible)}>
                    {pinVisible ? 'Ẩn PIN' : 'Hiện PIN'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <label>
                Email
                <input name="email" type="email" required autoComplete="username" />
              </label>
              <label>
                Mật khẩu
                <input name="password" type="password" required autoComplete="current-password" />
              </label>
            </>
          )}

          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="button" disabled={disabled}>
            {sending ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </form>

        {isStudent && (
          <p className="muted">Dùng máy chung thì nhớ đăng xuất khi học xong.</p>
        )}
      </div>
    </div>
  )
}
