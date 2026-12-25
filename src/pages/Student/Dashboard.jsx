import { Link } from 'react-router'
import { grades } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import styles from './Dashboard.module.css'
import Projectile from './Projectile.jsx'
import Ring from './Ring.jsx'

export default function StudentDashboard() {
  const { access } = useAuth()
  const details = [
    access.studentCode && `Mã học sinh: ${access.studentCode}`,
    access.className && `Lớp: ${access.className}`,
  ].filter(Boolean)
  // Mã học sinh có dạng HS + khối + 3 số, ví dụ HS10001. Chỉ dùng để làm nổi khóa học của khối mình.
  const ownGrade = Number(access.studentCode.match(/^HS(1[0-2])\d{3}$/)?.[1])

  return (
    <>
      <header className="page-header">
        <h1>Xin chào{access.fullName && `, ${access.fullName}`}</h1>
        <p>{details.join(' · ')}</p>
      </header>

      {/* Chưa có dữ liệu học tập (GĐ2–4): truyền value/text thật vào đây khi có. */}
      <section className={styles.banner} aria-label="Kết quả học tập">
        <div className={styles.rings}>
          <Ring label="Bài đã học" value={null} />
          <Ring label="Luyện tập" value={null} />
          <Ring label="Điểm trung bình" value={null} />
        </div>
        <div className={styles.picture}>
          <Projectile />
        </div>
      </section>

      <div className={styles.columns}>
        <section>
          <h2>Khóa học</h2>
          <div className={styles.courses}>
            {grades.map(({ grade, topics }) => (
              <Link
                key={grade}
                to={`/student/courses/${grade}`}
                className={`${styles.course} ${grade === ownGrade ? styles.own : ''}`}
              >
                <span className={styles.gradeTile} data-grade={grade}>
                  {grade}
                </span>
                <span>
                  <strong>Vật lí {grade}</strong>
                  <small>{grade === ownGrade ? 'Khối của em' : `${topics.length} chủ đề`}</small>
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
