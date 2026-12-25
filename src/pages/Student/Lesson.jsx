import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import Result from '../../components/common/Result.jsx'
import Video from '../../components/common/Video.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useLoad } from '../../hooks/useLoad.js'
import { openPdf } from '../../services/files.js'
import { openLesson, setLessonDone } from '../../services/learning.js'
import { kinds, sortByPosition } from '../../utils/lessons.js'
import { parseVideo } from '../../utils/video.js'
import styles from './Lesson.module.css'

function Resource({ item }) {
  const { busy, result, run } = useAction()
  const open = () =>
    run(
      async () =>
        (await openPdf(item.storage_path)) ? {} : { message: 'Không mở được PDF. Hãy kiểm tra mạng rồi thử lại.' },
      '',
    )

  return (
    <li>
      <h3>{item.title}</h3>
      {item.body && <p className={styles.body}>{item.body}</p>}
      {item.storage_path && (
        <button type="button" className="button button-secondary" disabled={busy} onClick={open}>
          {busy ? 'Đang mở…' : 'Mở PDF'}
        </button>
      )}
      {item.external_url && (
        <a className="button button-secondary" href={item.external_url} target="_blank" rel="noreferrer">
          Mở link
        </a>
      )}
      {result?.error && <Result result={result} />}
    </li>
  )
}

export default function StudentLesson() {
  const { id } = useParams()
  const load = useCallback(() => openLesson(id), [id])
  const { status, data: lesson, reload } = useLoad(load)
  const { busy, result, run } = useAction()

  if (status !== 'ready') return <LoadState status={status} onRetry={reload} />
  if (!lesson) {
    return (
      <div className="message-page">
        <Empty title="Không mở được bài này">Bài đang ẩn, đã bị xóa hoặc thuộc khóa em chưa được học.</Empty>
        <Link className="button" to="/student">
          Về trang của em
        </Link>
      </div>
    )
  }

  const video = parseVideo(lesson.video_url)
  const resources = sortByPosition(lesson.resources)

  async function toggle() {
    const done = !lesson.done
    if (await run(() => setLessonDone(id, done), done ? 'Đã ghi nhận em học xong bài này.' : 'Đã bỏ đánh dấu.')) {
      reload()
    }
  }

  return (
    <article className={styles.lesson}>
      <header>
        <Link to={`/student/courses/${lesson.grade}`}>Vật lí {lesson.grade}</Link>
        <h1>{lesson.title}</h1>
        <p className="muted">{lesson.topic}</p>
      </header>
      {lesson.summary && <p className={styles.body}>{lesson.summary}</p>}
      {video && <Video embed={video.embed} title={`Video bài giảng: ${lesson.title}`} />}
      {!video && !resources.length && <Empty title="Bài này chưa có nội dung">Em quay lại sau nhé.</Empty>}

      {kinds.map(({ kind, label }) => {
        const items = resources.filter((item) => item.kind === kind)
        return (
          items.length > 0 && (
            <section key={kind}>
              <h2>{label}</h2>
              <ul className={styles.resources}>
                {items.map((item) => (
                  <Resource key={item.id} item={item} />
                ))}
              </ul>
            </section>
          )
        )
      })}

      <footer className={styles.finish}>
        <button
          type="button"
          className={`button ${lesson.done ? 'button-secondary' : ''}`}
          disabled={busy}
          onClick={toggle}
        >
          {busy ? 'Đang lưu…' : lesson.done ? 'Bỏ đánh dấu đã học xong' : 'Đã học xong'}
        </button>
        <Result result={result} />
      </footer>
    </article>
  )
}
