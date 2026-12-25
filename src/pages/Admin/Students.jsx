import { useState } from 'react'
import { Link } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import PrintOnly from '../../components/common/PrintOnly.jsx'
import Result from '../../components/common/Result.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { createStudent, loadStudents } from '../../services/students.js'
import { downloadXlsx } from '../../utils/office.js'
import { studentsFile } from '../../utils/studentList.js'
import ImportStudents from './ImportStudents.jsx'
import PrintedList from './PrintedList.jsx'
import Slips, { SlipList } from './Slips.jsx'
import StudentDetail from './StudentDetail.jsx'
import StudentForm from './StudentForm.jsx'
import styles from './Admin.module.css'

// Tìm không phân biệt hoa thường và dấu: "le an" tìm thấy "Lê Ân".
const plain = (text) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim()

// slips nằm ở AdminArea để chuyển sang mục quản trị khác rồi quay lại không mất PIN chưa in.
export default function Students({ slips, setSlips }) {
  const { status, data, reload } = useLoad(loadStudents)
  const { busy, result, run, clear } = useAction()
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [panel, setPanel] = useState(null) // 'add' | 'import' | null
  const [added, setAdded] = useState({ count: 0, classId: undefined })
  const [openId, setOpenId] = useState(null)
  const [removed, setRemoved] = useState('')
  const [printing, setPrinting] = useState(null) // { what: 'slips' | 'list', turn }

  if (status !== 'ready') {
    return (
      <>
        <header className="page-header">
          <h1>Học sinh</h1>
        </header>
        <LoadState status={status} onRetry={reload} />
      </>
    )
  }

  const { students, classes, locksKnown } = data
  const needle = plain(query)
  const shown = students.filter(
    ({ name, code, classId }) =>
      (!classFilter || classId === classFilter) && (plain(name).includes(needle) || plain(code).includes(needle)),
  )
  // Phiếu lấy tên và lớp mới nhất trong danh sách.
  const currentSlips = slips.map((slip) => {
    const student = students.find(({ id }) => id === slip.id)
    return student ? { ...slip, name: student.name, className: student.className } : slip
  })

  // Phiếu xếp theo thứ tự cấp, nên in ra đúng thứ tự trong file đã nhập.
  function addSlip({ id, name, className, code }, pin) {
    setSlips((list) => [...list.filter((slip) => slip.id !== id), { id, name, className, code, pin }])
  }

  function addCreated({ student, pin }) {
    addSlip({ id: student.id, name: student.full_name, className: student.class.name, code: student.student_code }, pin)
  }

  async function add(name, classId) {
    setRemoved('')
    const reply = await run(() => createStudent(name, classId), `Đã thêm ${name}. Nhập tiếp em khác hoặc bấm Đóng.`)
    // Thất bại cũng tải lại: có thể máy chủ đã làm xong nhưng câu trả lời bị mất.
    reload()
    if (!reply) return
    addCreated(reply)
    setAdded(({ count }) => ({ count: count + 1, classId }))
  }

  const print = (what) => setPrinting((last) => ({ what, turn: (last?.turn ?? 0) + 1 }))
  const filterName = classes.find(({ id }) => id === classFilter)?.name

  function show(next) {
    clear()
    setRemoved('')
    setPanel(next)
    setAdded({ count: 0, classId: classFilter || undefined })
  }

  function handleRemoved({ id, name }) {
    setSlips((list) => list.filter((slip) => slip.id !== id))
    setOpenId(null)
    setRemoved(`Đã xóa ${name}.`)
    reload()
  }

  return (
    <>
      <header className={styles.titleRow}>
        <h1>Học sinh</h1>
        {!panel && classes.length > 0 && (
          <div className="button-row">
            <button type="button" className="button" onClick={() => show('add')}>
              Thêm học sinh
            </button>
            <button type="button" className="button button-secondary" onClick={() => show('import')}>
              Nhập từ Excel, Word
            </button>
          </div>
        )}
      </header>

      {panel === 'add' && (
        <section className={styles.panel} aria-label="Thêm học sinh">
          <StudentForm
            key={added.count}
            classes={classes}
            classId={added.classId}
            busy={busy}
            submitText="Thêm học sinh"
            onSubmit={add}
            onCancel={() => show(null)}
          />
          <Result result={result} />
        </section>
      )}

      {panel === 'import' && (
        <ImportStudents
          classes={classes}
          students={students}
          onCreated={addCreated}
          onFinished={reload}
          onClose={() => show(null)}
        />
      )}

      <Slips slips={currentSlips} onPrint={() => print('slips')} onClear={() => setSlips([])} />

      {printing && (
        <PrintOnly key={printing.turn}>
          {printing.what === 'slips' ? (
            <SlipList slips={currentSlips} />
          ) : (
            <PrintedList title={`Danh sách học sinh${filterName ? ` lớp ${filterName}` : ''}`} students={shown} />
          )}
        </PrintOnly>
      )}

      {removed && <Result result={{ done: removed }} />}
      {!locksKnown && (
        <div className={`notice ${styles.row}`}>
          <span className={styles.name}>Chưa biết em nào đang bị khóa tạm do nhập sai PIN.</span>
          <button type="button" className="button button-secondary" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!classes.length ? (
        <Empty title="Chưa có lớp nào">
          <Link to="/admin/classes">Thêm lớp trước</Link>, rồi quay lại thêm học sinh.
        </Empty>
      ) : !students.length ? (
        <Empty title="Chưa có học sinh nào">Bấm “Thêm học sinh” để bắt đầu.</Empty>
      ) : (
        <>
          <div className={`${styles.form} ${styles.filters}`}>
            <label className={styles.wide}>
              Tìm theo tên hoặc mã
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label>
              Lớp
              <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
                <option value="">Tất cả lớp</option>
                {classes.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className={styles.listHead}>
            <p className="muted" role="status">
              {shown.length ? `${shown.length} học sinh` : 'Không có học sinh nào khớp.'}
            </p>
            {shown.length > 0 && (
              <span className={styles.actions}>
                <button type="button" onClick={() => downloadXlsx('danh-sach-hoc-sinh.xlsx', studentsFile(shown))}>
                  Tải Excel
                </button>
                <button type="button" onClick={() => print('list')}>
                  In hoặc lưu PDF
                </button>
              </span>
            )}
          </div>

          <ul className={styles.rows}>
            {shown.map((student) => {
              const open = openId === student.id
              return (
                <li key={student.id}>
                  <div className={styles.row}>
                    <span className={styles.name}>
                      <strong>{student.name}</strong>
                      <small>
                        {student.code}, lớp {student.className}
                      </small>
                    </span>
                    {student.disabled ? (
                      <span className={`badge ${styles.badgeDanger}`}>Bị khóa</span>
                    ) : (
                      student.locked && <span className={`badge ${styles.badgeWarn}`}>Khóa tạm</span>
                    )}
                    <span className={styles.actions}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`${open ? 'Đóng' : 'Chi tiết'} ${student.name}`}
                        onClick={() => {
                          setRemoved('')
                          setOpenId(open ? null : student.id)
                        }}
                      >
                        {open ? 'Đóng' : 'Chi tiết'}
                      </button>
                    </span>
                  </div>
                  {open && (
                    <StudentDetail
                      student={student}
                      classes={classes}
                      onPin={addSlip}
                      onChanged={reload}
                      onRemoved={handleRemoved}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}
