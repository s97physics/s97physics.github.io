import { statusText } from '../../utils/studentList.js'
import styles from './PrintedList.module.css'

export default function PrintedList({ title, students }) {
  return (
    <table className={styles.table}>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th>STT</th>
          <th>Mã học sinh</th>
          <th>Họ tên</th>
          <th>Lớp</th>
          <th>Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        {students.map((student, index) => (
          <tr key={student.id}>
            <td>{index + 1}</td>
            <td>{student.code}</td>
            <td>{student.name}</td>
            <td>{student.className}</td>
            <td>{statusText(student)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
