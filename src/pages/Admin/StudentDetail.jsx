import { useCallback, useState } from 'react'
import Result from '../../components/common/Result.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import {
  deleteStudent,
  disableStudent,
  enableStudent,
  loadLogins,
  resetPin,
  unlockStudent,
  updateStudent,
} from '../../services/students.js'
import ExtraCourses from './ExtraCourses.jsx'
import StudentForm from './StudentForm.jsx'
import styles from './Admin.module.css'

const time = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

function Logins({ studentId }) {
  const load = useCallback(() => loadLogins(studentId), [studentId])
  const { status, data } = useLoad(load)
  if (status === 'loading') return <p className="muted">Đang tải…</p>
  if (status === 'error') return <p className="muted">Không tải được lịch sử đăng nhập.</p>
  if (!data.length) return <p className="muted">Chưa đăng nhập lần nào.</p>
  return (
    <ul className={styles.logins}>
      {data.map(({ id, success, created_at }) => (
        <li key={id}>
          {time.format(new Date(created_at))}
          <span className={success ? undefined : styles.wrong}>{success ? 'Thành công' : 'Sai PIN'}</span>
        </li>
      ))}
    </ul>
  )
}

export default function StudentDetail({ student, classes, onPin, onChanged, onRemoved }) {
  const { busy, result, run, clear } = useAction()
  const [asking, setAsking] = useState(null) // 'reset' | 'disable' | 'enable' | 'delete' | null
  const [typedCode, setTypedCode] = useState('')
  const { id, code, name } = student

  function ask(next) {
    clear()
    setTypedCode('')
    setAsking(next)
  }

  async function perform(action, done) {
    const data = await run(action, done)
    onChanged() // thất bại cũng tải lại: có thể máy chủ đã làm xong nhưng câu trả lời bị mất
    if (!data) return
    setAsking(null)
    if (data.pin) onPin(student, data.pin)
  }

  const questions = {
    reset: {
      text: `Cấp PIN mới cho ${name}? PIN cũ hết hiệu lực ngay và em bị đăng xuất khỏi mọi máy.`,
      button: 'Cấp PIN mới',
      go: () => perform(() => resetPin(id), 'Đã cấp PIN mới. Xem phiếu ở đầu trang.'),
    },
    disable: {
      text: `Khóa tài khoản của ${name}? Em không đăng nhập được nữa; dữ liệu vẫn giữ nguyên.`,
      button: 'Khóa tài khoản',
      danger: true,
      go: () => perform(() => disableStudent(id), 'Đã khóa tài khoản.'),
    },
    enable: {
      text: `Mở lại tài khoản của ${name}? Em sẽ có PIN mới.`,
      button: 'Mở lại tài khoản',
      go: () => perform(() => enableStudent(id), 'Đã mở lại tài khoản. Xem phiếu ở đầu trang.'),
    },
    delete: {
      text: `Xóa vĩnh viễn ${name}? Không khôi phục lại được. Nếu chỉ muốn ngừng sử dụng, hãy khóa tài khoản.`,
      button: 'Xóa vĩnh viễn',
      danger: true,
      go: async () => {
        if (await run(() => deleteStudent(id, code), '')) onRemoved(student)
      },
    },
  }
  const question = questions[asking]

  return (
    <div className={styles.detail}>
      <StudentForm
        key={`${name}|${student.classId}`}
        student={student}
        classes={classes}
        busy={busy}
        submitText="Lưu thay đổi"
        onSubmit={(newName, classId) => perform(() => updateStudent(id, newName, classId), 'Đã lưu thay đổi.')}
      />

      <Result result={result} />

      {question ? (
        <div className={styles.confirm} role="group" aria-label={question.button}>
          <p>{question.text}</p>
          {asking === 'delete' && (
            <label className={styles.field}>
              Gõ mã {code} để xác nhận
              <input
                value={typedCode}
                autoComplete="off"
                spellCheck="false"
                onChange={(event) => setTypedCode(event.target.value)}
              />
            </label>
          )}
          <div className="button-row">
            <button
              type="button"
              className={`button ${question.danger ? styles.danger : ''}`}
              disabled={busy || (asking === 'delete' && typedCode.trim().toUpperCase() !== code)}
              onClick={question.go}
            >
              {busy ? 'Đang thực hiện…' : question.button}
            </button>
            <button type="button" className="button button-secondary" disabled={busy} onClick={() => ask(null)}>
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <div className="button-row">
          {student.locked && !student.disabled && (
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() => perform(() => unlockStudent(id), 'Đã mở khóa tạm. Em dùng tiếp PIN cũ.')}
            >
              {busy ? 'Đang thực hiện…' : 'Mở khóa tạm'}
            </button>
          )}
          {student.disabled ? (
            <button type="button" className="button" disabled={busy} onClick={() => ask('enable')}>
              Mở lại tài khoản
            </button>
          ) : (
            <>
              <button type="button" className="button button-secondary" disabled={busy} onClick={() => ask('reset')}>
                Cấp PIN mới
              </button>
              <button type="button" className="button button-secondary" disabled={busy} onClick={() => ask('disable')}>
                Khóa tài khoản
              </button>
            </>
          )}
          <button type="button" className="button button-secondary" disabled={busy} onClick={() => ask('delete')}>
            Xóa
          </button>
        </div>
      )}

      <ExtraCourses studentId={id} grade={classes.find((item) => item.id === student.classId)?.grade} />

      <div>
        <h3>10 lần đăng nhập gần nhất</h3>
        <Logins studentId={id} />
      </div>
    </div>
  )
}
