import { Link } from 'react-router'
import Empty from '../../components/common/Empty.jsx'
import LoadState from '../../components/common/LoadState.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useLoad } from '../../hooks/useLoad.js'
import { countStudents, listClasses } from '../../services/classes.js'
import styles from './Admin.module.css'

async function loadOverview() {
  const [students, classes] = await Promise.all([countStudents(), listClasses()])
  return { students, classes }
}

function Numbers({ students, classes }) {
  return (
    <>
      <dl className={styles.numbers}>
        <div>
          <dt>Học sinh</dt>
          <dd>{students.total}</dd>
        </div>
        <div>
          <dt>Đang hoạt động</dt>
          <dd>{students.active}</dd>
        </div>
        <div>
          <dt>Bị khóa</dt>
          <dd>{students.disabled}</dd>
        </div>
      </dl>

      <section className="section">
        <h2>Học sinh theo lớp</h2>
        {classes.length ? (
          <ul className={styles.classList}>
            {classes.map(({ id, name, grade, studentCount }) => (
              <li key={id} data-grade={grade}>
                <strong>{name}</strong>
                <span>{studentCount} học sinh</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Chưa có lớp nào">
            <Link to="/admin/classes">Thêm lớp đầu tiên</Link>
          </Empty>
        )}
      </section>
    </>
  )
}

export default function Overview() {
  const { access } = useAuth()
  const { status, data, reload } = useLoad(loadOverview)

  return (
    <>
      <header className="page-header">
        <h1>Xin chào{access.fullName && `, ${access.fullName}`}</h1>
      </header>
      {status === 'ready' ? <Numbers {...data} /> : <LoadState status={status} onRetry={reload} />}
    </>
  )
}
