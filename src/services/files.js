import { supabase } from './supabase.js'

// Kho PDF riêng tư. Quyền đọc, ghi do database kiểm tra (RLS), không do trang này.
const bucket = () => supabase.storage.from('lesson-files')
const HOUR = 3600
export const MAX_MB = 20

// Trả về câu báo lỗi nếu file không dùng được, chuỗi rỗng nếu dùng được.
export async function checkPdf(file) {
  if (file.size > MAX_MB * 1024 * 1024) return `File lớn hơn ${MAX_MB} MB. Hãy nén PDF rồi chọn lại.`
  const head = await file.slice(0, 1024).text()
  return head.includes('%PDF-') ? '' : 'File này không phải PDF. Trong Word, hãy chọn Lưu thành PDF rồi chọn lại.'
}

export async function uploadPdf(lessonId, file) {
  const path = `${lessonId}/${crypto.randomUUID()}.pdf`
  const { error } = await bucket().upload(path, file, { contentType: 'application/pdf' })
  return error ? { message: 'Không tải được file lên. Hãy kiểm tra mạng rồi thử lại.' } : { path }
}

// Trả về true khi đã xóa hết.
export async function removeFiles(paths) {
  if (!paths.length) return true
  const { data, error } = await bucket().remove(paths)
  return !error && data.length === paths.length
}

export async function listFiles(lessonId) {
  const { data, error } = await bucket().list(lessonId, { limit: 1000 })
  if (error) throw error
  return data.map(({ name }) => `${lessonId}/${name}`)
}

// Mở PDF ở thẻ mới bằng link tạm 1 giờ. Mở thẻ trống TRƯỚC khi chờ mạng,
// vì trình duyệt chặn thẻ mở sau khi chờ. Trả về false khi không mở được.
export async function openPdf(path) {
  const tab = window.open('', '_blank')
  const { data } = await bucket()
    .createSignedUrl(path, HOUR)
    .catch(() => ({ data: null }))
  if (!data) {
    tab?.close()
    return false
  }
  if (tab) {
    tab.opener = null
    tab.location.replace(data.signedUrl)
  } else window.location.assign(data.signedUrl)
  return true
}
