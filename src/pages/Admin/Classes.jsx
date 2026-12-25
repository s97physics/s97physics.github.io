import { useState } from 'react'
import Empty from '../../components/common/Empty.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import Result from '../../components/common/Result.jsx'
import { grades } from '../../config/site.js'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { deleteClass, listClasses, saveClass } from '../../services/classes.js'
import styles from './Admin.module.css'

function ClassForm({ item, busy, onSave, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name').trim().replace(/\s+/g, ' ')
    if (name) onSave({ id: item?.id, name, grade: Number(form.get('grade')) })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Tên lớp
        <input name="name" required maxLength={20} defaultValue={item?.name} placeholder="Ví dụ: 11A1" autoFocus />
      </label>
      <label>
        Khối
        <select name="grade" defaultValue={item?.grade ?? 10}>
          {grades.map(({ grade }) => (
            <option key={grade}>{grade}</option>
          ))}
        </select>
      </label>
      <div className="button-row">
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Đang lưu…' : 'Lưu lớp'}
        </button>
        <button type="button" className="button button-secondary" disabled={busy} onClick={onCancel}>
          Hủy
        </button>
      </div>
    </form>
  )
}

export default function Classes() {
  const { status, data: classes, reload } = useLoad(listClasses)
  // open: { mode: 'add' } | { mode: 'edit' | 'delete', id } | null
  const [open, setOpen] = useState(null)
  const { busy, result, run, clear } = useAction()

  function show(next) {
    setOpen(next)
    clear()
  }

  async function submit(action, done) {
    if (!(await run(action, done))) return
    setOpen(null)
    reload()
  }

  const save = (values) =>
    submit(() => saveClass(values), values.id ? `Đã lưu lớp ${values.name}.` : `Đã thêm lớp ${values.name}.`)

  if (status !== 'ready') {
    return (
      <>
        <header className="page-header">
          <h1>Lớp</h1>
        </header>
        <LoadState status={status} onRetry={reload} />
      </>
    )
  }

  return (
    <>
      <header className={styles.titleRow}>
        <h1>Lớp</h1>
        {open?.mode !== 'add' && (
          <button type="button" className="button" disabled={busy} onClick={() => show({ mode: 'add' })}>
            Thêm lớp
          </button>
        )}
      </header>

      {result && (
        <div className={styles.result}>
          <Result result={result} />
        </div>
      )}

      {open?.mode === 'add' && (
        <section className={styles.panel} aria-label="Thêm lớp">
          <ClassForm busy={busy} onSave={save} onCancel={() => show(null)} />
        </section>
      )}

      {!classes.length && open?.mode !== 'add' && (
        <Empty title="Chưa có lớp nào">Bấm “Thêm lớp” để bắt đầu.</Empty>
      )}

      <ul className={styles.rows}>
        {classes.map((item) => {
          const mode = open?.id === item.id ? open.mode : null
          return (
            <li key={item.id}>
              <div className={styles.row}>
                <span className={styles.grade} data-grade={item.grade}>
                  {item.grade}
                </span>
                <span className={styles.name}>
                  <strong>{item.name}</strong>
                  <small>{item.studentCount} học sinh</small>
                </span>
                {!mode && (
                  <span className={styles.actions}>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Sửa lớp ${item.name}`}
                      onClick={() => show({ mode: 'edit', id: item.id })}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Xóa lớp ${item.name}`}
                      onClick={() => show({ mode: 'delete', id: item.id })}
                    >
                      Xóa
                    </button>
                  </span>
                )}
              </div>

              {mode === 'edit' && (
                <ClassForm item={item} busy={busy} onSave={save} onCancel={() => show(null)} />
              )}
              {mode === 'delete' &&
                (item.studentCount > 0 ? (
                  <div className={styles.confirm}>
                    <p>
                      Lớp {item.name} còn {item.studentCount} học sinh nên không xóa được. Hãy chuyển các em
                      sang lớp khác trước.
                    </p>
                    <button type="button" className="button button-secondary" onClick={() => show(null)}>
                      Đóng
                    </button>
                  </div>
                ) : (
                  <div className={styles.confirm}>
                    <p>Xóa lớp {item.name}? Không khôi phục lại được.</p>
                    <div className="button-row">
                      <button
                        type="button"
                        className={`button ${styles.danger}`}
                        disabled={busy}
                        onClick={() => submit(() => deleteClass(item.id), `Đã xóa lớp ${item.name}.`)}
                      >
                        {busy ? 'Đang xóa…' : 'Xóa lớp'}
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        disabled={busy}
                        onClick={() => show(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ))}
            </li>
          )
        })}
      </ul>
    </>
  )
}
