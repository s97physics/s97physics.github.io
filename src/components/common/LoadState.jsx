// Hiện khi dữ liệu của trang quản trị chưa sẵn sàng.
export default function LoadState({ status, onRetry }) {
  if (status === 'loading') {
    return (
      <p className="muted" role="status">
        Đang tải…
      </p>
    )
  }
  return (
    <div className="message-page">
      <p className="notice notice-error" role="alert">
        Không tải được dữ liệu. Hãy kiểm tra mạng rồi thử lại.
      </p>
      <button type="button" className="button" onClick={onRetry}>
        Thử lại
      </button>
    </div>
  )
}
