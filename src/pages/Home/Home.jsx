import { Link } from 'react-router'
import { grades, site } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import styles from './Home.module.css'
import Projectile from './Projectile.jsx'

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
        <Projectile />
      </section>

      <section className="section">
        <h2>Chọn khối lớp</h2>
        <div className="grid">
          {grades.map(({ grade, topics }) => (
            <Link key={grade} className="card" to={`/courses/${grade}`}>
              <h3 className={styles.gradeName}>
                Vật lí <span>{grade}</span>
              </h3>
              <ul className={styles.topics}>
                {topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
              <span className="card-link">Vào Lớp {grade}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Cách sử dụng</h2>
        <ol className={styles.steps}>
          <li>Nhận mã học sinh và PIN từ giáo viên.</li>
          <li>
            Bấm <strong>Đăng nhập</strong>, chọn mục <strong>Học sinh</strong>.
          </li>
          <li>Vào khối lớp của mình để học bài, luyện tập và làm bài kiểm tra.</li>
        </ol>
      </section>
    </>
  )
}
