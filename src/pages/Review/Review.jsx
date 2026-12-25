import { Navigate, useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import GradeHeader from '../../components/common/GradeHeader.jsx'
import GradeTabs from '../../components/common/GradeTabs.jsx'
import { findGrade } from '../../config/site.js'
import NotFound from '../NotFound/NotFound.jsx'

export default function Review() {
  const { grade } = useParams()
  if (!grade) return <Navigate to="/review/10" replace />
  const info = findGrade(grade)
  if (!info) return <NotFound />

  return (
    <>
      <GradeHeader grade={info.grade} title={`Ôn tập kiểm tra Vật lí ${info.grade}`}>
        Ba dạng câu hỏi: chọn một đáp án, đúng/sai và trả lời ngắn.
      </GradeHeader>
      <GradeTabs base="/review" />
      <div className="grid">
        <section>
          <Empty title="Bài luyện tập">
            Chưa có bài luyện tập. Bài sẽ được sắp xếp theo từng bài học.
          </Empty>
        </section>
        <section>
          <Empty title="Đề kiểm tra">
            Chưa có đề kiểm tra. Khi có đề, học sinh đăng nhập để làm bài.
          </Empty>
        </section>
      </div>
    </>
  )
}
