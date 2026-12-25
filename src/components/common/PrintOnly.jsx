import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import styles from './PrintOnly.module.css'

// Mở hộp thoại in và chỉ in nội dung bên trong, bỏ phần còn lại của trang.
// Đổi key để in lại. Trong hộp thoại in có thể chọn lưu thành PDF.
export default function PrintOnly({ children }) {
  useEffect(() => {
    const timer = setTimeout(() => window.print(), 50)
    return () => clearTimeout(timer)
  }, [])
  return createPortal(
    <div className={styles.print} aria-hidden="true">
      {children}
    </div>,
    document.body,
  )
}
