import { Navigate, useParams } from 'react-router'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import GradeTabs from '../../components/common/GradeTabs.jsx'
import { findGrade } from '../../config/site.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function Lectures() {
  const { grade } = useParams()
  if (!grade) return <Navigate to="/lectures/10" replace />
  const info = findGrade(grade)
  if (!info) return <NotFound />

  return (
    <>
      <GradeHeader grade={info.grade} title={`Bài giảng Vật lí ${info.grade}`}>
        Bài giảng đang được chuẩn bị. Khi có bài, học sinh đăng nhập để xem.
      </GradeHeader>
      <GradeTabs base="/lectures" />
      <ul className="topic-list">
        {info.topics.map((topic) => (
          <li key={topic}>
            <h3>{topic}</h3>
            <span className="badge">Sắp có</span>
          </li>
        ))}
      </ul>
    </>
  )
}
