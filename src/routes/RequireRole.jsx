import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import Loading from '../components/common/Loading.jsx'

// Chỉ để điều hướng cho đúng. Quyền thật do database (RLS) quyết định.
export default function RequireRole({ role, children }) {
  const { status, access, retry } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'error') {
    return (
      <main className="container page message-page">
        <h1>Không kết nối được</h1>
        <p>Chưa kiểm tra được tài khoản của bạn. Hãy kiểm tra mạng rồi thử lại.</p>
        <button type="button" className="button" onClick={retry}>
          Thử lại
        </button>
      </main>
    )
  }
  if (!access) return <Navigate to="/login" replace />
  if (access.role !== role) return <Navigate to="/forbidden" replace />
  return children
}
