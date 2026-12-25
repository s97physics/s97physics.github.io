import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import { findGrade } from '../../config/site.js'
import { useLoad } from '../../hooks/useLoad.js'
import { loadMyCourse } from '../../services/learning.js'
import { groupByTopic } from '../../utils/lessons.js'
import NotFound from '../NotFound/NotFound.jsx'
import styles from './Lesson.module.css'

function Lessons({ grade }) {
  const load = useCallback(() => loadMyCourse(grade), [grade])
  const { status, data: course, reload } = useLoad(load)
  if (status !== 'ready') return <LoadState status={status} onRetry={reload} />
  if (!course) {
    return <Empty title="Em chưa được học khóa này">Cần học thêm khóa này thì em nhờ giáo viên mở quyền.</Empty>
  }

  return (
    <>
      <section>
        <h2>Bài giảng</h2>
        {!course.lessons.length && <Empty title="Chưa có bài giảng">Bài mới của giáo viên sẽ hiện ở đây.</Empty>}
        {course.lessons.length > 0 && (
          <p className="muted">
            Đã học xong {course.doneCount} trong {course.lessonCount} bài
          </p>
        )}
        {groupByTopic(course.lessons, grade).map(({ topic, lessons }) => (
          <div key={topic} className={styles.topic}>
            <h3>{topic}</h3>
            <ul className={styles.lessons}>
              {lessons.map(({ id, title, summary, opened, done }) => (
                <li key={id}>
                  <Link to={`/student/lessons/${id}`}>
                    <span>
                      <strong>{title}</strong>
                      {summary && <small>{summary}</small>}
                    </span>
                    {(done || opened) && (
                      <span className={`badge ${done ? styles.done : ''}`}>{done ? 'Đã học xong' : 'Đang học'}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      {['Bài luyện tập', 'Đề kiểm tra'].map((title) => (
        <section key={title} className="section">
          <h2>{title}</h2>
          <Empty title="Chưa có nội dung">Sẽ có ở giai đoạn sau.</Empty>
        </section>
      ))}
    </>
  )
}

export default function StudentCourse() {
  const info = findGrade(useParams().grade)
  if (!info) return <NotFound />

  return (
    <>
      <GradeHeader grade={info.grade} title={`Vật lí ${info.grade}`}>
        {info.topics.join(' · ')}
      </GradeHeader>
      <Lessons key={info.grade} grade={info.grade} />
    </>
  )
}
