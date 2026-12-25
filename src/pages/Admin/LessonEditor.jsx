import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import LoadState from '../../components/common/LoadState.jsx'
import Result from '../../components/common/Result.jsx'
import Video from '../../components/common/Video.jsx'
import { findGrade } from '../../config/site.js'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { deleteLesson, loadLesson, saveLesson } from '../../services/lessons.js'
import { parseVideo } from '../../utils/video.js'
import NotFound from '../NotFound/NotFound.jsx'
import Confirm from './Confirm.jsx'
import Resources from './Resources.jsx'
import styles from './Admin.module.css'

function Editor({ lesson, reload }) {
  const { busy, result, run, clear } = useAction()
  const [videoText, setVideoText] = useState(lesson.video_url ?? '')
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const video = parseVideo(videoText)
  const wrongVideo = videoText.trim() !== '' && !video
  const topics = [...new Set([...findGrade(String(lesson.grade)).topics, lesson.topic])]
  const list = `/admin/courses/${lesson.grade}`

  async function save(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    // Cả hai nút đều lưu nội dung đang gõ; nút "toggle" đổi thêm trạng thái ẩn hiện.
    const toggle = event.nativeEvent.submitter?.value === 'toggle'
    const shown = toggle ? !lesson.is_published : lesson.is_published
    const title = form.get('title').trim()
    if (!title || wrongVideo) return
    const values = {
      title,
      topic: form.get('topic'),
      summary: form.get('summary').trim(),
      video_url: video?.url ?? null,
      is_published: shown,
    }
    const done = shown ? 'Đã lưu. Học sinh đang thấy bài này.' : 'Đã lưu. Bài đang ẩn với học sinh.'
    if (await run(() => saveLesson(lesson.id, values), done)) reload()
  }

  async function remove() {
    const reply = await run(() => deleteLesson(lesson.id), '')
    // Cảnh báo (nếu có) hiện ở trang danh sách, vì bài này không còn nữa.
    if (reply) navigate(list, { state: { warning: reply.warning } })
  }

  return (
    <>
      <header className={styles.titleRow}>
        <div>
          <Link to={list}>Bài học Vật lí {lesson.grade}</Link>
          <h1>{lesson.title}</h1>
        </div>
        <span className={`badge ${lesson.is_published ? '' : styles.badgeWarn}`}>
          {lesson.is_published ? 'Đang hiện' : 'Đang ẩn'}
        </span>
      </header>

      <form className={`${styles.panel} ${styles.stack}`} onSubmit={save}>
        <div className={styles.pair}>
          <label className={styles.field}>
            Tên bài
            <input name="title" required maxLength={200} defaultValue={lesson.title} />
          </label>
          <label className={styles.field}>
            Chủ đề
            <select name="topic" defaultValue={lesson.topic}>
              {topics.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
          </label>
        </div>
        <label className={styles.field}>
          Mô tả ngắn (không bắt buộc)
          <textarea name="summary" rows={3} maxLength={2000} defaultValue={lesson.summary} />
        </label>
        <label className={styles.field}>
          Link video YouTube hoặc Google Drive (không bắt buộc)
          <input
            value={videoText}
            inputMode="url"
            autoComplete="off"
            maxLength={500}
            aria-invalid={wrongVideo}
            onChange={(event) => setVideoText(event.target.value)}
          />
          <small>Video Google Drive cần bật chia sẻ “Bất kỳ ai có đường liên kết”.</small>
        </label>
        {wrongVideo && (
          <p className="notice notice-error" role="alert">
            Link này không phải video YouTube hoặc file Google Drive.
          </p>
        )}
        {video && <Video embed={video.embed} title={`Xem trước video: ${lesson.title}`} />}

        <Result result={result} />
        <div className="button-row">
          <button type="submit" className="button" disabled={busy || wrongVideo}>
            {busy ? 'Đang lưu…' : 'Lưu bài'}
          </button>
          <button type="submit" value="toggle" className="button button-secondary" disabled={busy || wrongVideo}>
            {lesson.is_published ? 'Lưu và ẩn bài' : 'Lưu và hiện cho học sinh'}
          </button>
        </div>
      </form>

      <Resources lessonId={lesson.id} resources={lesson.resources} reload={reload} />

      <section className={styles.group}>
        {deleting ? (
          <Confirm
            text={
              lesson.openedCount
                ? `${lesson.openedCount} em đã mở bài này. Xóa bài sẽ mất phần đã học của các em ở bài này và mọi tài liệu, không khôi phục được. Nên ẩn bài thay vì xóa.`
                : 'Xóa bài này cùng mọi tài liệu? Không khôi phục lại được.'
            }
            button="Xóa bài học"
            busy={busy}
            onYes={remove}
            onNo={() => setDeleting(false)}
          />
        ) : (
          <button
            type="button"
            className="button button-secondary"
            disabled={busy}
            onClick={() => {
              clear()
              setDeleting(true)
            }}
          >
            Xóa bài học
          </button>
        )}
      </section>
    </>
  )
}

export default function LessonEditor() {
  const { id } = useParams()
  const load = useCallback(() => loadLesson(id), [id])
  const { status, data: lesson, reload } = useLoad(load)
  if (status !== 'ready') return <LoadState status={status} onRetry={reload} />
  if (!lesson) return <NotFound />
  return <Editor key={lesson.id} lesson={lesson} reload={reload} />
}
