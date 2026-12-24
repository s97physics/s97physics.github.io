import { Link } from 'react-router'

export default function Forbidden() {
  return (
    <div className="message-page">
      <h1>Bạn không có quyền xem trang này</h1>
      <p className="muted">Trang này dành cho tài khoản khác. Hãy quay về trang chủ.</p>
      <Link className="button" to="/">
        Về trang chủ
      </Link>
    </div>
  )
}
