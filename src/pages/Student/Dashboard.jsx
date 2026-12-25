import { Link } from 'react-router'
import LoadState from '../../components/common/LoadState.jsx'
import Notices from '../../components/common/Notices.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useLoad } from '../../hooks/useLoad.js'
import { loadMyCourses, loadRecentLesson } from '../../services/learning.js'
import styles from './Dashboard.module.css'
import Projectile from './Projectile.jsx'
import Ring from './Ring.jsx'

export default function StudentDashboard() {
  const { access } = useAuth()
  const details = [
    access.studentCode && `Mã học sinh: ${access.studentCode}`,
    access.className && `Lớp: ${access.className}`,
  ].filter(Boolean)
  const { status, data: courses, reload } = useLoad(loadMyCourses)
  const { data: recent } = useLoad(loadRecentLesson)
  const sum = (key) => (courses ?? []).reduce((total, course) => total + course[key], 0)
  const lessonCount = sum('lessonCount')
  const doneCount = sum('doneCount')

  return (
    <>
      <header className="page-header">
        <h1>Xin chào{access.fullName && `, ${access.fullName}`}</h1>
        <p>{details.join(' · ')}</p>
      </header>

      {/* Luyện tập và điểm chưa có dữ liệu (GĐ3): truyền value/text thật vào đây khi có. */}
      <section className={styles.banner} aria-label="Kết quả học tập">
        <div className={styles.rings}>
          <Ring
            label="Bài đã học"
            value={lessonCount ? doneCount / lessonCount : null}
            text={`${doneCount}/${lessonCount}`}
          />
          <Ring label="Luyện tập" value={null} />
          <Ring label="Điểm trung bình" value={null} />
        </div>
        <div className={styles.picture}>
          <Projectile />
        </div>
      </section>

      <Notices />

      <div className={styles.columns}>
        <section>
          <h2>Khóa học</h2>
          {status !== 'ready' && <LoadState status={status} onRetry={reload} />}
          <div className={styles.courses}>
            {recent && (
              <Link to={`/student/lessons/${recent.id}`} className={styles.course}>
                <span>
                  <strong>Học tiếp: {recent.title}</strong>
                </span>
                <span className={styles.open}>Mở</span>
              </Link>
            )}
            {courses?.map(({ grade, title, lessonCount: total, doneCount: done }) => (
              <Link
                key={grade}
                to={`/student/courses/${grade}`}
                className={`${styles.course} ${grade === access.grade ? styles.own : ''}`}
              >
                <span className={styles.gradeTile} data-grade={grade}>
                  {grade}
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{total ? `Đã học xong ${done} trong ${total} bài` : 'Chưa có bài giảng'}</small>
                </span>
                <span className={styles.open}>Mở</span>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.panel}>
          <h2>Đề kiểm tra sắp tới</h2>
          <p>Chưa có đề kiểm tra. Khi giáo viên giao đề, ngày giờ sẽ hiện ở đây.</p>
        </section>

        <section className={`${styles.panel} ${styles.todo}`}>
          <h2>Bài luyện tập cần làm</h2>
          <p>Chưa có bài luyện tập nào.</p>
        </section>
      </div>
    </>
  )
}
