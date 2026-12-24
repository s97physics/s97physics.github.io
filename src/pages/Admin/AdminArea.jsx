import { Link, Route, Routes } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import AreaLayout from '../../components/layout/AreaLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import NotFound from '../NotFound/NotFound.jsx'
import { sections } from './sections.js'

const links = [
  { to: '/admin', text: 'Tổng quan', icon: 'home', end: true },
  ...sections.map(({ path, title, icon }) => ({ to: `/admin/${path}`, text: title, icon })),
]

function Dashboard() {
  const { access } = useAuth()
  return (
    <>
      <header className="page-header">
        <h1>Xin chào{access.fullName && `, ${access.fullName}`}</h1>
        <p>Các mục dưới đây mới là khung giao diện. Chức năng sẽ có ở giai đoạn sau.</p>
      </header>
      <div className="grid">
        {sections.map(({ path, title, plan }) => (
          <Link key={path} className="card" to={`/admin/${path}`}>
            <h2>{title}</h2>
            <p className="muted">{plan}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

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
  return (
    <Routes>
      <Route element={<AreaLayout label="Khu quản trị" links={links} />}>
        <Route index element={<Dashboard />} />
        {sections.map(({ path, title, plan }) => (
          <Route key={path} path={path} element={<Section title={title} plan={plan} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
