import styles from './Admin.module.css'

// Họ tên và lớp: dùng cho cả thêm mới và sửa.
export default function StudentForm({ student, classes, classId, busy, submitText, onSubmit, onCancel }) {
  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name').trim().replace(/\s+/g, ' ')
    if (name) onSubmit(name, form.get('class'))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.wide}>
        Họ và tên
        <input name="name" required maxLength={100} autoComplete="off" defaultValue={student?.name} autoFocus={!student} />
      </label>
      <label>
        Lớp
        <select name="class" required defaultValue={student?.classId ?? classId}>
          {classes.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="button-row">
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Đang lưu…' : submitText}
        </button>
        {onCancel && (
          <button type="button" className="button button-secondary" disabled={busy} onClick={onCancel}>
            Đóng
          </button>
        )}
      </div>
    </form>
  )
}
