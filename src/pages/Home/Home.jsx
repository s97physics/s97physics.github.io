import { Link } from 'react-router'
import GradeArt from '../../components/common/GradeArt.jsx'
import Notices from '../../components/common/Notices.jsx'
import { grades, site } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import HoopGame from './HoopGame.jsx'
import styles from './Home.module.css'

export default function Home() {
  const { access } = useAuth()

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.intro}>
          <h1>{site.tagline}</h1>
          <p>{site.description}</p>
          {!access && (
            <Link className={`button ${styles.primary}`} to="/login">
              Đăng nhập để học
            </Link>
          )}
        </div>
        <HoopGame />
      </section>

      <section className="section">
        <h2>Chọn khối lớp</h2>
        <div className={styles.grades}>
          {grades.map(({ grade, topics }) => (
            <Link key={grade} className={styles.grade} data-grade={grade} to={`/courses/${grade}`}>
              <GradeArt grade={grade} />
              <h3>
                Vật lí <span>{grade}</span>
              </h3>
              <ul className={styles.topics}>
                {topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
              <span className={styles.enter}>Vào Lớp {grade}</span>
            </Link>
          ))}
        </div>
      </section>

      <Notices />

      <section className="section">
        <h2>Cách sử dụng</h2>
        <ol className={styles.steps}>
          <li>
            <span>Nhận mã học sinh và PIN từ giáo viên.</span>
          </li>
          <li>
            <span>
              Bấm <strong>Đăng nhập</strong>, chọn mục <strong>Học sinh</strong>.
            </span>
          </li>
          <li>
            <span>Vào khối lớp của mình để học bài, luyện tập và làm bài kiểm tra.</span>
          </li>
        </ol>
      </section>
    </>
  )
}
