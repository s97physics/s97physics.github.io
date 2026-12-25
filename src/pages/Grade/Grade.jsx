import { Link, useParams } from 'react-router'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import { findGrade } from '../../config/site.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function Grade() {
  const info = findGrade(useParams().grade)
  if (!info) return <NotFound />

  return (
    <>
      <GradeHeader grade={info.grade} title={`Vật lí ${info.grade}`}>
        {info.summary}
      </GradeHeader>

      <div className="grid">
        <Link className="card" to={`/lectures/${info.grade}`}>
          <h2>Bài giảng</h2>
          <p className="muted">Video, lý thuyết và tài liệu theo từng chủ đề.</p>
          <span className="card-link">Xem bài giảng Lớp {info.grade}</span>
        </Link>
        <Link className="card" to={`/review/${info.grade}`}>
          <h2>Ôn tập kiểm tra</h2>
          <p className="muted">Bài luyện tập và đề kiểm tra có chấm điểm.</p>
          <span className="card-link">Ôn tập Lớp {info.grade}</span>
        </Link>
      </div>

      <section className="section">
        <h2>Các chủ đề</h2>
        <ul className="topic-list">
          {info.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
