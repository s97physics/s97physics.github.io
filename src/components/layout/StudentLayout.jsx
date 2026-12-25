import { useAuth } from '../../hooks/useAuth.js'
import { useLoad } from '../../hooks/useLoad.js'
import { loadMyCourses } from '../../services/learning.js'
import AreaLayout from './AreaLayout.jsx'

// Menu chỉ có các khóa em được học. Trong lúc tải thì hiện trước khóa của khối mình.
export default function StudentLayout() {
  const { access } = useAuth()
  const { data: courses } = useLoad(loadMyCourses)
  const grades = courses?.map(({ grade }) => grade) ?? [access.grade]
  const links = [
    { to: '/student', text: 'Tổng quan', icon: 'home', end: true },
    ...grades.map((grade) => ({ to: `/student/courses/${grade}`, text: `Vật lí ${grade}`, icon: 'book' })),
  ]
  return <AreaLayout label="Khu học sinh" links={links} />
}
