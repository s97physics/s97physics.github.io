import { useCallback, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import GradeTabs from '../../components/common/GradeTabs.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import Result from '../../components/common/Result.jsx'
import { findGrade } from '../../config/site.js'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { addLesson, loadCourse, saveLessonOrder } from '../../services/lessons.js'
import { groupByTopic, move } from '../../utils/lessons.js'
import NotFound from '../NotFound/NotFound.jsx'
import MoveButtons from './MoveButtons.jsx'
import styles from './Admin.module.css'

function Lessons({ info }) {
  const { grade, topics } = info
  const load = useCallback(() => loadCourse(grade), [grade])
  const { status, data: course, reload } = useLoad(load)
  const { busy, result, run, clear } = useAction()
  const [adding, setAdding] = useState(false)
  const navigate = useNavigate()
  const { state } = useLocation() // { warning } sau khi xóa bài

  if (status !== 'ready') return <LoadState status={status} onRetry={reload} />

  const { lessons } = course
  const groups = groupByTopic(lessons, grade)

  async function add(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim()
    if (!title) return
    const position = Math.max(0, ...lessons.map((lesson) => lesson.position)) + 1
    const reply = await run(() => addLesson(course.id, form.get('topic'), title, position), '')
    if (reply) navigate(`/admin/lessons/${reply.row.id}`)
  }

  async function reorder(groupAt, at, step) {
    const next = groups.map((group, index) =>
      index === groupAt ? { ...group, lessons: move(group.lessons, at, step) } : group,
    )
    const ids = next.flatMap((group) => group.lessons.map(({ id }) => id))
    await run(() => saveLessonOrder(course.id, ids), 'Đã đổi thứ tự.')
    reload()
  }

  return (
    <>
      {adding ? (
        <section className={styles.panel} aria-label="Thêm bài học">
          <form className={styles.stack} onSubmit={add}>
            <div className={styles.pair}>
              <label className={styles.field}>
                Tên bài
                <input name="title" required maxLength={200} autoFocus />
              </label>
              <label className={styles.field}>
                Chủ đề
                <select name="topic">
                  {topics.map((topic) => (
                    <option key={topic}>{topic}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="button-row">
              <button type="submit" className="button" disabled={busy}>
                {busy ? 'Đang tạo…' : 'Tạo bài và soạn tiếp'}
              </button>
              <button
                type="button"
                className="button button-secondary"
                disabled={busy}
                onClick={() => {
                  setAdding(false)
                  clear()
                }}
              >
                Hủy
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button type="button" className="button" onClick={() => setAdding(true)}>
          Thêm bài học
        </button>
      )}

      {(result?.error || result?.done || state?.warning) && (
        <div className={styles.group}>
          <Result result={result ?? { error: state.warning }} />
        </div>
      )}

      {!lessons.length && !adding && (
        <div className={styles.group}>
          <Empty title={`Vật lí ${grade} chưa có bài học`}>Bài mới luôn ẩn cho đến khi được bấm hiện.</Empty>
        </div>
      )}

      {groups.map((group, groupAt) => (
        <section key={group.topic} className={styles.group}>
          <h2>{group.topic}</h2>
          <ul className={styles.rows}>
            {group.lessons.map((lesson, at) => (
              <li key={lesson.id}>
                <div className={`${styles.row} ${styles.wrapRow}`}>
                  <span className={styles.name}>
                    <Link to={`/admin/lessons/${lesson.id}`}>{lesson.title}</Link>
                    <small>
                      {lesson.resourceCount} tài liệu, {lesson.openedCount} em đã mở
                    </small>
                  </span>
                  <span className={`badge ${lesson.is_published ? '' : styles.badgeWarn}`}>
                    {lesson.is_published ? 'Đang hiện' : 'Đang ẩn'}
                  </span>
                  <span className={styles.actions}>
                    <MoveButtons
                      name={lesson.title}
                      index={at}
                      count={group.lessons.length}
                      busy={busy}
                      onMove={(step) => reorder(groupAt, at, step)}
                    />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

export default function Courses() {
  const { grade } = useParams()
  if (!grade) return <Navigate to="/admin/courses/10" replace />
  const info = findGrade(grade)
  if (!info) return <NotFound />

  return (
    <>
      <header className="page-header">
        <h1>Khóa học</h1>
      </header>
      <GradeTabs base="/admin/courses" />
      <Lessons key={grade} info={info} />
    </>
  )
}
