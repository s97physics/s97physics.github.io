import { supabase } from './supabase.js'

// Database chỉ cho admin đọc và ghi bảng classes (RLS); trang này không tự quyết định quyền.
const NETWORK = 'Không thực hiện được. Hãy kiểm tra mạng, hoặc đăng nhập lại rồi thử lại.'
const MESSAGES = {
  23505: 'Đã có lớp trùng tên này.',
  23503: 'Lớp còn học sinh nên không xóa được. Hãy chuyển học sinh sang lớp khác trước.',
}

// Không có quyền thì database trả về 0 dòng chứ không báo lỗi, nên phải kiểm tra số dòng.
async function run(query) {
  const { data, error } = await query
  if (error) return { message: MESSAGES[error.code] ?? NETWORK }
  return data.length ? {} : { message: NETWORK }
}

const byName = (a, b) => a.grade - b.grade || a.name.localeCompare(b.name, 'vi', { numeric: true })

export async function listClasses() {
  const { data, error } = await supabase.from('classes').select('id, name, grade, students(count)')
  if (error) throw error
  return data
    .map(({ students, ...item }) => ({ ...item, studentCount: students[0]?.count ?? 0 }))
    .sort(byName)
}

export function saveClass({ id, name, grade }) {
  const table = supabase.from('classes')
  const values = { name, grade }
  return run((id ? table.update(values).eq('id', id) : table.insert(values)).select('id'))
}

export async function deleteClass(id) {
  // Hỏi lại số học sinh ngay trước khi xóa, vì danh sách trên màn hình có thể đã cũ.
  const { count, error } = await supabase
    .from('students')
    .select('id', { count: 'exact', head: true })
    .eq('class_id', id)
  if (error || count === null) return { message: NETWORK }
  if (count > 0) return { message: MESSAGES[23503] }
  return run(supabase.from('classes').delete().eq('id', id).select('id'))
}

export async function countStudents() {
  const count = () => supabase.from('students').select('id', { count: 'exact', head: true })
  const [active, disabled] = await Promise.all([
    count().eq('status', 'active'),
    count().eq('status', 'disabled'),
  ])
  if (active.error || disabled.error) throw active.error ?? disabled.error
  return { active: active.count, disabled: disabled.count, total: active.count + disabled.count }
}
