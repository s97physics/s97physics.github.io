import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthContext } from '../hooks/useAuth.js'
import { fetchAccess, MESSAGES, signInStudent, signInTeacher, signOut } from '../services/auth.js'
import { supabase } from '../services/supabase.js'

const SIGNED_OUT = { status: 'ready', access: null }

// status: 'loading' (đang kiểm tra) | 'ready' (access = null nghĩa là chưa đăng nhập) | 'error' (không hỏi được máy chủ)
export function AuthProvider({ children }) {
  const [state, setState] = useState(supabase ? { status: 'loading', access: null } : SIGNED_OUT)
  const [notice, setNotice] = useState('')
  const signingIn = useRef(false)
  const userId = useRef(null)
  const latest = useRef(0) // chỉ nhận kết quả của lần kiểm tra mới nhất

  // Trả về access, hoặc null nếu phiên không còn quyền, hoặc undefined nếu lỗi kết nối.
  const loadAccess = useCallback(async (session) => {
    const ticket = ++latest.current
    userId.current = session.user.id
    try {
      const access = await fetchAccess(session.user.id)
      if (!access) await signOut()
      if (ticket === latest.current) setState({ status: 'ready', access })
      return access
    } catch {
      if (ticket === latest.current) setState({ status: 'error', access: null })
      return undefined
    }
  }, [])

  useEffect(() => {
    if (!supabase) return undefined
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || (event === 'INITIAL_SESSION' && !session)) {
        latest.current += 1
        userId.current = null
        setState(SIGNED_OUT)
        return
      }
      // Tải lại trang, hoặc một tab khác vừa đăng nhập bằng tài khoản khác.
      const changed = session && session.user.id !== userId.current
      if (changed && !signingIn.current) {
        setState({ status: 'loading', access: null })
        // Không gọi supabase ngay trong callback này (có thể tự khóa lẫn nhau).
        setTimeout(() => loadAccess(session), 0)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [loadAccess])

  // Dùng chung cho hai cách đăng nhập. Trả về { access } hoặc { message }.
  const signIn = useCallback(
    async (request, invalidMessage) => {
      signingIn.current = true
      setNotice('')
      try {
        const result = await request()
        if (!result.session) return { message: result.message }
        const access = await loadAccess(result.session)
        if (access) return { access }
        return { message: access === null ? invalidMessage : MESSAGES.network }
      } catch {
        return { message: MESSAGES.network }
      } finally {
        signingIn.current = false
      }
    },
    [loadAccess],
  )

  const value = useMemo(
    () => ({
      ...state,
      notice,
      configured: Boolean(supabase),
      loginStudent: (code, pin) => signIn(() => signInStudent(code, pin), MESSAGES.studentInvalid),
      loginTeacher: (email, password) =>
        signIn(() => signInTeacher(email, password), MESSAGES.teacherInvalid),
      retry: async () => {
        setState({ status: 'loading', access: null })
        const { data } = await supabase.auth.getSession()
        if (data.session) await loadAccess(data.session)
        else setState(SIGNED_OUT)
      },
      logout: async () => {
        const confirmed = await signOut().catch(() => false)
        setNotice(
          confirmed
            ? 'Bạn đã đăng xuất.'
            : 'Đã đăng xuất trên máy này, nhưng chưa báo được cho máy chủ. Nếu dùng máy chung, hãy báo giáo viên.',
        )
      },
    }),
    [state, notice, signIn, loadAccess],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
