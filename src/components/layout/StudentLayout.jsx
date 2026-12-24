import { grades } from '../../config/site.js'
import AreaLayout from './AreaLayout.jsx'

const links = [
  { to: '/student', text: 'Tổng quan', icon: 'home', end: true },
  ...grades.map(({ grade }) => ({ to: `/student/courses/${grade}`, text: `Vật lí ${grade}`, icon: 'book' })),
]

export default function StudentLayout() {
  return <AreaLayout label="Khu học sinh" links={links} />
}
