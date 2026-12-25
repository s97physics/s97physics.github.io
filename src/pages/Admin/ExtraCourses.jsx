import { useCallback } from 'react'
import Result from '../../components/common/Result.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { loadExtraCourses, setExtraCourse } from '../../services/enrollments.js'
import styles from './Admin.module.css'

// Khóa đúng khối của lớp thì luôn được học; ở đây chỉ cấp thêm khóa của khối khác.
export default function ExtraCourses({ studentId, grade }) {
  const load = useCallback(() => loadExtraCourses(studentId), [studentId])
  const { status, data: courses, reload } = useLoad(load)
  const { busy, result, run } = useAction()

  async function change(course, granted) {
    await run(
      () => setExtraCourse(studentId, course.id, granted),
      granted ? `Đã cho học thêm ${course.title}.` : `Đã thu quyền học thêm ${course.title}.`,
    )
    reload()
  }

  return (
    <div className={styles.stack}>
      <fieldset className={styles.choices} disabled={busy}>
        <legend>Học thêm khóa của khối khác</legend>
        {status === 'loading' && <p className="muted">Đang tải…</p>}
        {status === 'error' && <p className="muted">Không tải được quyền học.</p>}
        {status === 'ready' &&
          courses
            .filter((course) => course.grade !== grade)
            .map((course) => (
              <label key={course.id} className={styles.check}>
                <input
                  type="checkbox"
                  checked={course.granted}
                  onChange={(event) => change(course, event.target.checked)}
                />
                {course.title}
              </label>
            ))}
      </fieldset>
      <Result result={result} />
    </div>
  )
}
