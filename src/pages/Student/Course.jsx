import { useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import { findGrade } from '../../config/site.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function StudentCourse() {
  const info = findGrade(useParams().grade)
  if (!info) return <NotFound />

  return (
    <>
      <GradeHeader grade={info.grade} title={`Vật lí ${info.grade}`}>
        {info.topics.join(' · ')}
      </GradeHeader>
      {['Bài giảng', 'Bài luyện tập', 'Đề kiểm tra'].map((title) => (
        <section key={title} className="section">
          <h2>{title}</h2>
          <Empty title="Chưa có nội dung">Sẽ có ở giai đoạn sau.</Empty>
        </section>
      ))}
    </>
  )
}
