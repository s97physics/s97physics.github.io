import { listFiles, removeFiles, uploadPdf } from './files.js'
import { supabase } from './supabase.js'
import { failed, write } from './write.js'

// Bài học và tài liệu, phía giáo viên. Database chỉ cho admin ghi (RLS).
const KEPT_FILE = 'Đã xóa, nhưng file PDF chưa xóa được khỏi kho. Học sinh không mở được file này nữa.'

export async function loadCourse(grade) {
  const { data, error } = await supabase
    .from('courses')
    .select(
      'id, lessons(id, topic, title, position, is_published, created_at, lesson_resources(count), lesson_progress(count))',
    )
    .eq('grade', grade)
    .single()
  if (error) throw error
  return {
    id: data.id,
    lessons: data.lessons.map(({ lesson_resources, lesson_progress, ...lesson }) => ({
      ...lesson,
      resourceCount: lesson_resources[0]?.count ?? 0,
      openedCount: lesson_progress[0]?.count ?? 0,
    })),
  }
}

export function addLesson(courseId, topic, title, position) {
  return write(
    supabase.from('lessons').insert({ course_id: courseId, topic, title, position }).select('id'),
  )
}

export async function saveLessonOrder(courseId, ids) {
  const { error } = await supabase.rpc('set_lesson_order', { p_course_id: courseId, p_lesson_ids: ids })
  return error ? { message: 'Chưa đổi được thứ tự. Danh sách vừa được tải lại, hãy thử lại.' } : {}
}

// Trả về null khi bài không còn.
export async function loadLesson(id) {
  const { data, error } = await supabase
    .from('lessons')
    .select(
      'id, topic, title, summary, video_url, is_published, courses(grade), lesson_progress(count), ' +
        'lesson_resources(id, kind, title, storage_path, external_url, body, position, created_at)',
    )
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const { courses, lesson_progress, lesson_resources, ...lesson } = data
  return {
    ...lesson,
    grade: courses.grade,
    openedCount: lesson_progress[0]?.count ?? 0,
    resources: lesson_resources,
  }
}

export const saveLesson = (id, values) => write(supabase.from('lessons').update(values).eq('id', id).select('id'))

export async function deleteLesson(id) {
  // Lấy cả file còn sót từ những lần xóa lỗi trước đó.
  const paths = await listFiles(id)
  const reply = await write(supabase.from('lessons').delete().eq('id', id).select('id'))
  if (reply.message) return reply
  return { warning: (await removeFiles(paths).catch(() => false)) ? '' : KEPT_FILE }
}

// source: { file } | { external_url } | { body }
export async function addResource(lessonId, { kind, title, position }, { file, ...source }) {
  const uploaded = file ? await uploadPdf(lessonId, file) : {}
  if (uploaded.message) return uploaded
  const reply = await write(
    supabase
      .from('lesson_resources')
      .insert({ lesson_id: lessonId, kind, title, position, storage_path: uploaded.path, ...source })
      .select('id'),
  ).catch(() => failed)
  if (reply.message && uploaded.path) await removeFiles([uploaded.path]).catch(() => {})
  return reply
}

export const saveResource = (id, values) =>
  write(supabase.from('lesson_resources').update(values).eq('id', id).select('id'))

export async function deleteResource({ id, storage_path }) {
  // Xóa dòng trước: nếu file xóa lỗi thì học sinh cũng không còn mở được nó.
  const reply = await write(supabase.from('lesson_resources').delete().eq('id', id).select('id'))
  if (reply.message || !storage_path) return reply
  return { warning: (await removeFiles([storage_path]).catch(() => false)) ? '' : KEPT_FILE }
}

// resources: theo thứ tự mới. Chỉ ghi những dòng đổi vị trí.
export async function saveResourceOrder(resources) {
  for (const [index, { id, position }] of resources.entries()) {
    if (position === index + 1) continue
    const reply = await saveResource(id, { position: index + 1 })
    if (reply.message) return reply
  }
  return {}
}
