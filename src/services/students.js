import { listClasses } from './classes.js'
import { supabase } from './supabase.js'

const PAGE = 1000 // số dòng tối đa Supabase trả về trong một lần
const LOST =
  'Mất kết nối trước khi nhận được kết quả. Hãy xem lại danh sách học sinh trước khi làm lại, vì thao tác có thể đã có hiệu lực.'

// Mọi thay đổi trên học sinh đi qua Edge Function admin-students; máy chủ tự kiểm tra quyền.
// Trả về dữ liệu của máy chủ, hoặc { message } khi không thành công.
// lost: không nhận được câu trả lời, nên không biết máy chủ đã làm xong hay chưa.
async function callAdmin(action, body) {
  const { data, error } = await supabase.functions.invoke('admin-students', { body: { action, ...body } })
  if (!error) return data
  const reply = await error.context?.json?.().catch(() => null)
  return reply?.error ? { message: reply.error } : { message: LOST, lost: true }
}

async function listAll() {
  const rows = []
  for (;;) {
    const { data, error } = await supabase
      .from('students')
      .select('id, student_code, status, class_id, profiles(full_name)')
      .order('student_code')
      .range(rows.length, rows.length + PAGE - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < PAGE) return rows
  }
}

export async function loadStudents() {
  // Không đọc được danh sách khóa tạm thì vẫn hiện học sinh, chỉ thiếu nhãn "Khóa tạm".
  const [rows, classes, locks] = await Promise.all([listAll(), listClasses(), callAdmin('locks')])
  const classNames = new Map(classes.map(({ id, name }) => [id, name]))
  const locked = new Set(locks.locked)
  return {
    classes,
    locksKnown: Boolean(locks.locked),
    students: rows.map((row) => ({
      id: row.id,
      code: row.student_code,
      name: row.profiles.full_name,
      classId: row.class_id,
      className: classNames.get(row.class_id) ?? '',
      disabled: row.status === 'disabled',
      locked: locked.has(row.id),
    })),
  }
}

export async function loadLogins(studentId) {
  const { data, error } = await supabase
    .from('login_events')
    .select('id, success, created_at')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(10)
  if (error) throw error
  return data
}

export const createStudent = (name, classId) => callAdmin('create', { full_name: name, class_id: classId })
export const updateStudent = (id, name, classId) =>
  callAdmin('update', { student_id: id, full_name: name, class_id: classId })
export const resetPin = (id) => callAdmin('reset_pin', { student_id: id })
export const unlockStudent = (id) => callAdmin('unlock', { student_id: id })
export const disableStudent = (id) => callAdmin('disable', { student_id: id })
export const enableStudent = (id) => callAdmin('enable', { student_id: id })
export const deleteStudent = (id, code) => callAdmin('delete', { student_id: id, student_code: code })
