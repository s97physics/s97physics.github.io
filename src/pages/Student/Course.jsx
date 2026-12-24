import { useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import { findGrade } from '../../config/site.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function StudentCourse() {
  const info = findGrade(useParams().grade)
  if (!info) return <NotFound />

  return (
    <>
      <header className="page-header">
        <h1>Vật lí {info.grade}</h1>
        <p>{info.topics.join(' · ')}</p>
      </header>
      {['Bài giảng', 'Bài luyện tập', 'Đề kiểm tra'].map((title) => (
        <section key={title} className="section">
          <h2>{title}</h2>
          <Empty title="Chưa có nội dung">Sẽ có ở giai đoạn sau.</Empty>
        </section>
      ))}
    </>
  )
}
