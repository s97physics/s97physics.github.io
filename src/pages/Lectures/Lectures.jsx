import { Link, Navigate, useParams } from 'react-router'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import GradeTabs from '../../components/common/GradeTabs.jsx'
import { findGrade } from '../../config/site.js'
import { useAuth } from '../../hooks/useAuth.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function Lectures() {
  const { grade } = useParams()
  const { access } = useAuth()
  if (!grade) return <Navigate to="/lectures/10" replace />
  const info = findGrade(grade)
  if (!info) return <NotFound />

  const target = !access ? '/login' : `/${access.role}/courses/${info.grade}`

  return (
    <>
      <GradeHeader grade={info.grade} title={`Bài giảng Vật lí ${info.grade}`}>
        Video, lý thuyết và bài tập theo từng chủ đề. Học sinh đăng nhập để xem bài.
      </GradeHeader>
      <GradeTabs base="/lectures" />
      <ul className="topic-list">
        {info.topics.map((topic) => (
          <li key={topic}>
            <h3>{topic}</h3>
          </li>
        ))}
      </ul>
      <div className="section">
        <Link className="button" to={target}>
          {access ? `Vào khóa Vật lí ${info.grade}` : 'Đăng nhập để học'}
        </Link>
      </div>
    </>
  )
}
