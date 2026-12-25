import { useState } from 'react'
import Empty from '../../components/common/Empty.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import Result from '../../components/common/Result.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { deleteNotification, listAllNotifications, saveNotification } from '../../services/notifications.js'
import Confirm from './Confirm.jsx'
import styles from './Admin.module.css'

const day = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' })

function NoteForm({ item, busy, onSave, onCancel }) {
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim()
    const publish = event.nativeEvent.submitter?.value === 'publish'
    if (title) onSave({ title, body: form.get('body').trim(), is_published: publish })
  }

  return (
    <form className={styles.stack} onSubmit={submit}>
      <label className={styles.field}>
        Tiêu đề
        <input name="title" required maxLength={150} defaultValue={item?.title} autoFocus />
      </label>
      <label className={styles.field}>
        Nội dung
        <textarea name="body" rows={4} maxLength={2000} defaultValue={item?.body} />
        <small>Ai vào trang chủ cũng đọc được. Không ghi điểm, PIN hay thông tin riêng của học sinh.</small>
      </label>
      <div className="button-row">
        <button type="submit" value="publish" className="button" disabled={busy}>
          {busy ? 'Đang lưu…' : item?.is_published ? 'Lưu' : 'Đăng'}
        </button>
        <button type="submit" value="draft" className="button button-secondary" disabled={busy}>
          {item?.is_published ? 'Lưu và gỡ xuống' : 'Lưu nháp'}
        </button>
        <button type="button" className="button button-secondary" disabled={busy} onClick={onCancel}>
          Hủy
        </button>
      </div>
    </form>
  )
}

export default function Notifications() {
  const { status, data: notes, reload } = useLoad(listAllNotifications)
  const { busy, result, run, clear } = useAction()
  const [open, setOpen] = useState(null) // { mode: 'add' } | { mode: 'edit' | 'delete', id } | null

  function show(next) {
    clear()
    setOpen(next)
  }

  async function perform(action, done) {
    if (await run(action, done)) setOpen(null)
    reload()
  }

  function save(item, values) {
    // Ngày đăng là lúc tin chuyển từ nháp sang đăng; sửa tin đang đăng thì giữ ngày cũ.
    const fresh = values.is_published && !item?.is_published
    perform(
      () => saveNotification(item?.id, { ...values, ...(fresh && { published_at: new Date().toISOString() }) }),
      values.is_published ? 'Đã đăng thông báo.' : 'Đã lưu nháp, học sinh không thấy tin này.',
    )
  }

  return (
    <>
      <header className={styles.titleRow}>
        <h1>Thông báo</h1>
        {status === 'ready' && open?.mode !== 'add' && (
          <button type="button" className="button" disabled={busy} onClick={() => show({ mode: 'add' })}>
            Viết thông báo
          </button>
        )}
      </header>

      {status !== 'ready' && <LoadState status={status} onRetry={reload} />}
      {open?.mode === 'add' && (
        <section className={styles.panel} aria-label="Viết thông báo">
          <NoteForm busy={busy} onSave={(values) => save(null, values)} onCancel={() => show(null)} />
        </section>
      )}
      <Result result={result} />
      {notes?.length === 0 && open?.mode !== 'add' && (
        <Empty title="Chưa có thông báo">Tin đã đăng hiện ở trang chủ và trang của học sinh.</Empty>
      )}

      <ul className={styles.rows}>
        {notes?.map((item) => {
          const mode = open?.id === item.id ? open.mode : null
          return (
            <li key={item.id}>
              <div className={`${styles.row} ${styles.wrapRow}`}>
                <span className={styles.name}>
                  <strong>{item.title}</strong>
                  <small>{item.is_published ? `Đăng ngày ${day.format(new Date(item.published_at))}` : 'Bản nháp'}</small>
                </span>
                {!mode && (
                  <span className={styles.actions}>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Sửa ${item.title}`}
                      onClick={() => show({ mode: 'edit', id: item.id })}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Xóa ${item.title}`}
                      onClick={() => show({ mode: 'delete', id: item.id })}
                    >
                      Xóa
                    </button>
                  </span>
                )}
              </div>
              {!mode && item.body && <p className={styles.body}>{item.body}</p>}
              {mode === 'edit' && (
                <NoteForm
                  item={item}
                  busy={busy}
                  onSave={(values) => save(item, values)}
                  onCancel={() => show(null)}
                />
              )}
              {mode === 'delete' && (
                <Confirm
                  text={`Xóa thông báo “${item.title}”? Không khôi phục lại được.`}
                  button="Xóa thông báo"
                  busy={busy}
                  onYes={() => perform(() => deleteNotification(item.id), 'Đã xóa thông báo.')}
                  onNo={() => show(null)}
                />
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
