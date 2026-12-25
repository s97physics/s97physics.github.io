import { NavLink } from 'react-router'
import { grades } from '../../config/site.js'

// Chọn khối; base là phần đầu địa chỉ, ví dụ "/lectures".
export default function GradeTabs({ base }) {
  return (
    <nav className="pills" aria-label="Chọn khối lớp">
      {grades.map(({ grade }) => (
        <NavLink key={grade} to={`${base}/${grade}`} data-grade={grade}>
          Lớp {grade}
        </NavLink>
      ))}
    </nav>
  )
}
