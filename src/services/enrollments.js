import { supabase } from './supabase.js'
import { write } from './write.js'

// Quyền học thêm ngoài khối của lớp.
export async function loadExtraCourses(studentId) {
  const [courses, granted] = await Promise.all([
    supabase.from('courses').select('id, grade, title').order('grade'),
    supabase.from('enrollments').select('course_id').eq('student_id', studentId),
  ])
  if (courses.error || granted.error) throw courses.error ?? granted.error
  const ids = new Set(granted.data.map((row) => row.course_id))
  return courses.data.map((course) => ({ ...course, granted: ids.has(course.id) }))
}

export function setExtraCourse(studentId, courseId, granted) {
  const table = supabase.from('enrollments')
  const row = { student_id: studentId, course_id: courseId }
  return write((granted ? table.insert(row) : table.delete().match(row)).select('course_id'))
}
