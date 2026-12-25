import { supabase, supabaseUrl } from './supabase.js'

// Chỉ dùng thông báo chung (P5): không tiết lộ mã có tồn tại không, số lần thử còn lại hay giờ hết khóa.
export const MESSAGES = {
  studentInvalid:
    'Mã học sinh hoặc PIN không đúng, hoặc tài khoản tạm thời chưa đăng nhập được. Hãy thử lại sau hoặc liên hệ giáo viên.',
  teacherInvalid: 'Email hoặc mật khẩu không đúng, hoặc tài khoản chưa có quyền truy cập.',
  busy: 'Hệ thống đang bận, vui lòng đợi một lát rồi thử lại.',
  network: 'Không kết nối được tới hệ thống. Hãy kiểm tra mạng rồi thử lại.',
}

// Đăng nhập học sinh qua Edge Function student-login, rồi lưu phiên nhận được.
// Trả về { session } hoặc { message }.
export async function signInStudent(code, pin) {
  let response
  let body
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/student-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, pin }),
    })
    body = await response.json().catch(() => null)
  } catch {
    return { message: MESSAGES.network }
  }

  if (response.status === 400 || response.status === 401) return { message: MESSAGES.studentInvalid }
  if (!response.ok || !body?.access_token || !body?.refresh_token) return { message: MESSAGES.busy }

  const { data, error } = await supabase.auth.setSession({
    access_token: body.access_token,
    refresh_token: body.refresh_token,
  })
  return error || !data.session ? { message: MESSAGES.busy } : { session: data.session }
}

// Đăng nhập giáo viên bằng email + mật khẩu của Supabase Auth.
export async function signInTeacher(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (!error) return { session: data.session }
  if (error.status === 429 || error.status >= 500) return { message: MESSAGES.busy }
  if (!error.status) return { message: MESSAGES.network }
  return { message: MESSAGES.teacherInvalid }
}

// Hỏi database vai trò của phiên hiện tại. Trả về null khi phiên không còn quyền truy cập.
// Ném lỗi khi không hỏi được (mất mạng…), để không nhầm với "không có quyền".
export async function fetchAccess(userId) {
  const { data, error } = await supabase.rpc('get_my_access')
  if (error) throw error
  const row = data?.[0]
  if (row?.role !== 'admin' && row?.role !== 'student') return null

  const profile = await supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle()
  return {
    userId,
    role: row.role,
    fullName: profile.data?.full_name ?? '',
    studentCode: row.student_code ?? '',
    className: row.class_name ?? '',
    grade: row.grade, // khối của lớp hiện tại; null với giáo viên
  }
}

// Đăng xuất trên máy này. Trả về false nếu máy chủ chưa xác nhận đã hủy phiên (ví dụ mất mạng).
export async function signOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  return !error
}
