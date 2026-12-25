import styles from './Admin.module.css'

// Hỏi lại trước một thao tác không hoàn tác được.
export default function Confirm({ text, button, busy, onYes, onNo }) {
  return (
    <div className={styles.confirm} role="group" aria-label={button}>
      <p>{text}</p>
      <div className="button-row">
        <button type="button" className={`button ${styles.danger}`} disabled={busy} onClick={onYes}>
          {busy ? 'Đang xóa…' : button}
        </button>
        <button type="button" className="button button-secondary" disabled={busy} onClick={onNo}>
          Hủy
        </button>
      </div>
    </div>
  )
}
