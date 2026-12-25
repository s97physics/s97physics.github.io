import { useState } from 'react'
import { Route, Routes } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import AreaLayout from '../../components/layout/AreaLayout.jsx'
import NotFound from '../NotFound/NotFound.jsx'
import Classes from './Classes.jsx'
import Courses from './Courses.jsx'
import LessonEditor from './LessonEditor.jsx'
import Notifications from './Notifications.jsx'
import Overview from './Overview.jsx'
import Students from './Students.jsx'
import { sections } from './sections.js'

const links = [
  { to: '/admin', text: 'Tổng quan', icon: 'home', end: true },
  ...sections.map(({ path, title, icon }) => ({ to: `/admin/${path}`, text: title, icon })),
]

function Section({ title, plan }) {
  return (
    <>
      <header className="page-header">
        <h1>{title}</h1>
      </header>
      <Empty title="Sẽ có ở giai đoạn sau">{plan}</Empty>
    </>
  )
}

export default function AdminArea() {
  // PIN vừa cấp, chưa in. Chỉ nằm trong bộ nhớ; mất khi tải lại trang hoặc đăng xuất.
  const [slips, setSlips] = useState([])
  // Mục đã có chức năng; các mục còn lại hiện khung "Sẽ có ở giai đoạn sau".
  const pages = {
    classes: <Classes />,
    courses: <Courses />,
    notifications: <Notifications />,
    students: <Students slips={slips} setSlips={setSlips} />,
  }

  return (
    <Routes>
      <Route element={<AreaLayout label="Khu quản trị" links={links} />}>
        <Route index element={<Overview />} />
        {sections.map(({ path, title, plan }) => (
          <Route key={path} path={path} element={pages[path] ?? <Section title={title} plan={plan} />} />
        ))}
        <Route path="courses/:grade" element={<Courses />} />
        <Route path="lessons/:id" element={<LessonEditor />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
