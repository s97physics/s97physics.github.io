import { supabase } from './supabase.js'

// Phía học sinh. Database chỉ trả về bài đang hiện thuộc khóa em được học (RLS),
// nên ở đây không lọc lại quyền.

export async function loadMyCourses() {
  const { data, error } = await supabase.rpc('get_my_courses')
  if (error) throw error
  return data.map((row) => ({
    id: row.course_id,
    grade: row.grade,
    title: row.title,
    lessonCount: row.lesson_count,
    doneCount: row.done_count,
  }))
}

// Bài mở gần đây nhất mà chưa học xong; null khi không có.
export async function loadRecentLesson() {
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('lessons!inner(id, title)')
    .is('completed_at', null)
    .order('last_opened_at', { ascending: false })
    .limit(1)
  if (error) throw error
  return data[0]?.lessons ?? null
}

// Trả về null khi em chưa được học khóa này.
export async function loadMyCourse(grade) {
  const course = (await loadMyCourses()).find((item) => item.grade === grade)
  if (!course) return null
  const { data, error } = await supabase
    .from('lessons')
    .select('id, topic, title, summary, position, created_at, lesson_progress(completed_at)')
    .eq('course_id', course.id)
  if (error) throw error
  return {
    ...course,
    lessons: data.map(({ lesson_progress, ...lesson }) => ({
      ...lesson,
      opened: lesson_progress.length > 0,
      done: Boolean(lesson_progress[0]?.completed_at),
    })),
  }
}

// Mở bài và ghi lại là đã mở. Trả về null khi bài không còn, đang ẩn hoặc em không được học.
export async function openLesson(id) {
  const [lesson] = await Promise.all([
    supabase
      .from('lessons')
      .select(
        'id, topic, title, summary, video_url, courses(grade), lesson_progress(completed_at), ' +
          'lesson_resources(id, kind, title, storage_path, external_url, body, position, created_at)',
      )
      .eq('id', id)
      .maybeSingle(),
    // Không ghi được "đã mở" thì vẫn cho xem bài.
    supabase.rpc('open_lesson', { p_lesson_id: id }).then(null, () => {}),
  ])
  if (lesson.error) throw lesson.error
  if (!lesson.data) return null
  const { courses, lesson_progress, lesson_resources, ...rest } = lesson.data
  return {
    ...rest,
    grade: courses?.grade,
    done: Boolean(lesson_progress[0]?.completed_at),
    resources: lesson_resources,
  }
}

export async function setLessonDone(id, done) {
  const { data, error } = await supabase.rpc('set_lesson_done', { p_lesson_id: id, p_done: done })
  return error || !data ? { message: 'Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.' } : {}
}
