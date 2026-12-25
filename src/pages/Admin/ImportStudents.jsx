import { useEffect, useRef, useState } from 'react'
import { createStudent } from '../../services/students.js'
import { downloadXlsx, readOffice } from '../../utils/office.js'
import { matchList, readList, templateFile } from '../../utils/studentList.js'
import styles from './Admin.module.css'

function RowList({ title, rows, describe }) {
  if (!rows.length) return null
  return (
    <div>
      <h3>{title}</h3>
      <ul className={styles.importRows}>
        {rows.map((row) => (
          <li key={row.where}>
            <span>{row.where}</span>
            <span>{row.name || '(trống)'}</span>
            <span>{describe(row)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ImportStudents({ classes, students, onCreated, onFinished, onClose }) {
  const [file, setFile] = useState(null) // { name, rows } hoặc { name, error }
  const [classId, setClassId] = useState('') // lớp cho các dòng không ghi lớp
  const [withDuplicates, setWithDuplicates] = useState(false)
  // phase: 'choose' | 'running' | 'done'
  const [progress, setProgress] = useState({ phase: 'choose', done: 0, total: 0, failed: [], stopped: false })
  const stop = useRef(false)
  // Khóa ngay lập tức, không đợi React vẽ lại: bấm đúp không được tạo trùng tài khoản.
  const started = useRef(false)

  // Rời trang giữa chừng thì ngừng tạo tiếp.
  useEffect(() => {
    stop.current = false
    return () => {
      stop.current = true
    }
  }, [])

  async function choose(event) {
    const input = event.target
    const picked = input.files[0]
    if (!picked) return
    const { tables, error } = readOffice(await picked.arrayBuffer())
    input.value = '' // cho phép chọn lại đúng file đó sau khi sửa
    setWithDuplicates(false)
    setClassId('')
    setFile({ name: picked.name, ...(error ? { error } : readList(tables, classes)) })
  }

  const needsClass = file?.rows?.some(({ className }) => className === null)
  const rows = matchList(file?.rows ?? [], classes, students, classId)
  const problems = rows.filter(({ problem }) => problem)
  const duplicates = rows.filter(({ duplicate }) => duplicate)
  const ready = rows.filter(({ problem, duplicate }) => !problem && (withDuplicates || !duplicate))

  async function start() {
    if (started.current) return
    started.current = true
    const failed = []
    let done = 0
    let stopped = false
    const show = (phase) => setProgress({ phase, done, total: ready.length, failed: [...failed], stopped })
    stop.current = false
    show('running')
    // Lần lượt từng em: mã học sinh do máy chủ cấp theo thứ tự trong file.
    for (const row of ready) {
      if (stop.current) {
        stopped = true
        break
      }
      const reply = await createStudent(row.name, row.classId).catch(() => ({ message: 'Lỗi kết nối.', lost: true }))
      if (reply.message) {
        failed.push({ ...row, message: reply.message })
        if (reply.lost) {
          stopped = true
          break
        }
      } else {
        done += 1
        onCreated(reply)
      }
      show('running')
    }
    show('done')
    onFinished()
  }

  if (progress.phase !== 'choose') {
    const { phase, done, total, failed, stopped } = progress
    const running = phase === 'running'
    return (
      <section className={styles.panel} aria-label="Nhập danh sách">
        <h2>{running ? 'Đang tạo tài khoản…' : `Đã tạo ${done} trong ${total} học sinh`}</h2>
        {running && (
          <>
            <progress className={styles.progress} value={done + failed.length} max={total} />
            <p role="status">
              {done + failed.length} trong {total} em. Đừng đóng hoặc tải lại trang.
            </p>
          </>
        )}
        {!running && stopped && (
          <p className="notice" role="status">
            Đã dừng giữa chừng. Muốn tạo tiếp thì nhập lại chính file này: các em đã có sẽ được nhận ra và bỏ qua.
            Em nào đã có trong danh sách mà thiếu phiếu thì cấp PIN mới cho em đó.
          </p>
        )}
        {!running && done > 0 && <p>Phiếu đăng nhập của các em ở ngay bên dưới. Hãy in trước khi đóng trang.</p>}
        <RowList title="Chưa tạo được" rows={failed} describe={({ message }) => message} />
        <div className="button-row">
          {running ? (
            <button type="button" className="button button-secondary" onClick={() => (stop.current = true)}>
              Dừng lại
            </button>
          ) : (
            <button type="button" className="button" onClick={onClose}>
              Đóng
            </button>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className={styles.panel} aria-label="Nhập danh sách">
      <h2>Nhập danh sách từ Excel hoặc Word</h2>
      <p>
        Dùng file Excel (.xlsx), hoặc Word (.docx) có kẻ bảng. Bảng cần cột <strong>Họ tên</strong>; nếu không có cột{' '}
        <strong>Lớp</strong> thì chọn lớp cho cả danh sách. Mã học sinh và PIN được tạo tự động.
      </p>
      <div className="button-row">
        <label className={`button ${styles.fileButton}`}>
          {file ? 'Chọn file khác' : 'Chọn file'}
          <input type="file" accept=".xlsx,.docx,.xls,.doc,.pdf" onChange={choose} />
        </label>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => downloadXlsx('mau-danh-sach-hoc-sinh.xlsx', templateFile(classes[0]?.name))}
        >
          Tải file Excel mẫu
        </button>
        <button type="button" className="button button-secondary" onClick={onClose}>
          Đóng
        </button>
      </div>

      {file?.error && (
        <p className="notice notice-error" role="alert">
          {file.name}: {file.error}
        </p>
      )}

      {needsClass && (
        <label className={styles.field}>
          File không ghi lớp. Các em này học lớp nào?
          <select value={classId} onChange={(event) => setClassId(event.target.value)}>
            <option value="">Chọn lớp</option>
            {classes.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}

      {rows.length > 0 && (!needsClass || classId) && (
        <>
          <p role="status">
            {file.name}: {rows.length} dòng, {ready.length} em sẽ được tạo
            {problems.length > 0 && `, ${problems.length} dòng lỗi bị bỏ qua`}.
          </p>
          <RowList title="Dòng lỗi" rows={problems} describe={({ problem }) => problem} />
          <RowList title="Trùng họ tên trong cùng lớp" rows={duplicates} describe={({ className }) => className} />
          {duplicates.length > 0 && (
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={withDuplicates}
                onChange={(event) => setWithDuplicates(event.target.checked)}
              />
              Đây là các em khác nhau, vẫn tạo {duplicates.length} em trùng tên
            </label>
          )}
          <RowList title="Sẽ tạo" rows={ready} describe={({ className }) => className} />
          <button type="button" className="button" disabled={!ready.length} onClick={start}>
            Tạo {ready.length} tài khoản
          </button>
        </>
      )}
    </section>
  )
}
