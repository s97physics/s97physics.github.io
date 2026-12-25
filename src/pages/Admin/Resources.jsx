import { useState } from 'react'
import Result from '../../components/common/Result.jsx'
import { useAction } from '../../hooks/useAction.js'
import { checkPdf, MAX_MB, openPdf } from '../../services/files.js'
import { addResource, deleteResource, saveResource, saveResourceOrder } from '../../services/lessons.js'
import { kinds, move, sortByPosition } from '../../utils/lessons.js'
import Confirm from './Confirm.jsx'
import MoveButtons from './MoveButtons.jsx'
import styles from './Admin.module.css'

const SOURCES = [
  { source: 'file', label: 'File PDF', short: 'file PDF' },
  { source: 'external_url', label: 'Đường link', short: 'đường link' },
  { source: 'body', label: 'Văn bản', short: 'văn bản' },
]
const sourceOf = (item) => (item.storage_path ? 'file' : item.external_url ? 'external_url' : 'body')
const describe = (item) =>
  `${kinds.find(({ kind }) => kind === item.kind).label}, ${SOURCES.find(({ source }) => source === sourceOf(item)).short}`

// Thêm hoặc sửa một tài liệu. Khi sửa thì không đổi loại nguồn và không thay file PDF.
function ResourceForm({ item, busy, onSubmit, onCancel }) {
  const [source, setSource] = useState(item ? sourceOf(item) : 'file')
  const [title, setTitle] = useState(item?.title ?? '')

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = source === 'file' ? form.get('file') : form.get(source).trim()
    if (!title.trim() || (!value && !item)) return
    onSubmit({ kind: form.get('kind'), title: title.trim() }, source === 'file' && item ? {} : { [source]: value })
  }

  return (
    <form className={styles.stack} onSubmit={submit}>
      {!item && (
        <fieldset className={styles.choices}>
          <legend>Dạng tài liệu</legend>
          {SOURCES.map((option) => (
            <label key={option.source} className={styles.check}>
              <input
                type="radio"
                name="source"
                checked={source === option.source}
                onChange={() => setSource(option.source)}
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      )}
      {source === 'file' && !item && (
        <label className={styles.field}>
          Chọn file PDF, tối đa {MAX_MB} MB
          <input
            type="file"
            name="file"
            accept=".pdf,application/pdf"
            required
            onChange={(event) => {
              const name = event.target.files[0]?.name.replace(/\.pdf$/i, '')
              if (name && !title) setTitle(name.normalize('NFC').slice(0, 200))
            }}
          />
        </label>
      )}
      {source === 'external_url' && (
        <label className={styles.field}>
          Đường link (bắt đầu bằng https://)
          <input
            type="url"
            name="external_url"
            required
            pattern="https://\S+"
            title="Link bắt đầu bằng https://"
            maxLength={2000}
            defaultValue={item?.external_url}
          />
        </label>
      )}
      {source === 'body' && (
        <label className={styles.field}>
          Nội dung
          <textarea name="body" rows={8} required maxLength={50000} defaultValue={item?.body} />
        </label>
      )}
      <div className={styles.pair}>
        <label className={styles.field}>
          Tên tài liệu
          <input required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className={styles.field}>
          Loại
          <select name="kind" defaultValue={item?.kind}>
            {kinds.map(({ kind, label }) => (
              <option key={kind} value={kind}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="button-row">
        <button type="submit" className="button" disabled={busy}>
          {busy ? (source === 'file' && !item ? 'Đang tải file lên…' : 'Đang lưu…') : item ? 'Lưu tài liệu' : 'Thêm tài liệu'}
        </button>
        <button type="button" className="button button-secondary" disabled={busy} onClick={onCancel}>
          Hủy
        </button>
      </div>
    </form>
  )
}

export default function Resources({ lessonId, resources, reload }) {
  const { busy, result, run, clear } = useAction()
  const [open, setOpen] = useState(null) // { mode: 'add' } | { mode: 'edit' | 'delete', id } | null
  const sorted = sortByPosition(resources)

  function show(next) {
    clear()
    setOpen(next)
  }

  async function perform(action, done) {
    const reply = await run(action, done)
    if (reply) setOpen(null)
    reload()
  }

  const add = (values, source) =>
    perform(async () => {
      const wrong = source.file && (await checkPdf(source.file))
      if (wrong) return { message: wrong }
      const position = Math.max(0, ...resources.map((item) => item.position)) + 1
      return addResource(lessonId, { ...values, position }, source)
    }, `Đã thêm “${values.title}”.`)

  return (
    <section className={styles.group}>
      <header className={styles.titleRow}>
        <h2>Tài liệu</h2>
        {open?.mode !== 'add' && (
          <button type="button" className="button" disabled={busy} onClick={() => show({ mode: 'add' })}>
            Thêm tài liệu
          </button>
        )}
      </header>

      {open?.mode === 'add' && (
        <div className={styles.panel}>
          <ResourceForm busy={busy} onSubmit={add} onCancel={() => show(null)} />
        </div>
      )}
      <Result result={result} />
      {!sorted.length && open?.mode !== 'add' && <p className="muted">Bài này chưa có tài liệu.</p>}

      <ul className={styles.rows}>
        {sorted.map((item, at) => {
          const mode = open?.id === item.id ? open.mode : null
          return (
            <li key={item.id}>
              <div className={`${styles.row} ${styles.wrapRow}`}>
                <span className={styles.name}>
                  <strong>{item.title}</strong>
                  <small>{describe(item)}</small>
                </span>
                {!mode && (
                  <span className={styles.actions}>
                    {item.storage_path && (
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Xem ${item.title}`}
                        onClick={() =>
                          run(async () => ((await openPdf(item.storage_path)) ? {} : { message: 'Không mở được PDF.' }), '')
                        }
                      >
                        Xem
                      </button>
                    )}
                    {item.external_url && (
                      <a href={item.external_url} target="_blank" rel="noreferrer" aria-label={`Xem ${item.title}`}>
                        Xem
                      </a>
                    )}
                    <MoveButtons
                      name={item.title}
                      index={at}
                      count={sorted.length}
                      busy={busy}
                      onMove={(step) => perform(() => saveResourceOrder(move(sorted, at, step)), 'Đã đổi thứ tự.')}
                    />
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
              {mode === 'edit' && (
                <ResourceForm
                  item={item}
                  busy={busy}
                  onSubmit={(values, source) =>
                    perform(() => saveResource(item.id, { ...values, ...source }), `Đã lưu “${values.title}”.`)
                  }
                  onCancel={() => show(null)}
                />
              )}
              {mode === 'delete' && (
                <Confirm
                  text={`Xóa “${item.title}”? Không khôi phục lại được.`}
                  button="Xóa tài liệu"
                  busy={busy}
                  onYes={() => perform(() => deleteResource(item), `Đã xóa “${item.title}”.`)}
                  onNo={() => show(null)}
                />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
