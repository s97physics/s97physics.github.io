import { useRef, useState } from 'react'

const FAILED = 'Không thực hiện được. Hãy kiểm tra mạng rồi thử lại.'

// Chạy một thao tác ghi dữ liệu: bấm nhiều lần vẫn chỉ gửi một yêu cầu, và giữ thông báo kết quả.
// action trả về { message } khi thất bại, { warning } khi xong nhưng có điều cần báo. run() trả về dữ liệu khi thành công, null khi thất bại.
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const locked = useRef(false)

  async function run(action, done) {
    if (locked.current) return null
    locked.current = true
    setBusy(true)
    setResult(null)
    const data = await action().catch(() => ({ message: FAILED }))
    locked.current = false
    setBusy(false)
    const problem = data.message ?? data.warning
    setResult(problem ? { error: problem } : { done })
    return data.message ? null : data
  }

  return { busy, result, run, clear: () => setResult(null) }
}
