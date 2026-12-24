import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="message-page">
      <h1>Không tìm thấy trang</h1>
      <p className="muted">Địa chỉ này không đúng hoặc trang đã được chuyển đi.</p>
      <Link className="button" to="/">
        Về trang chủ
      </Link>
    </div>
  )
}
