const NETWORK = 'Không thực hiện được. Hãy kiểm tra mạng, hoặc đăng nhập lại rồi thử lại.'

// Chạy một câu lệnh ghi có .select(). Trả về { row } khi thành công, { message } khi thất bại.
// messages: câu báo theo mã lỗi của database.
// Không có quyền thì database trả về 0 dòng chứ không báo lỗi, nên phải kiểm tra số dòng.
export async function write(query, messages = {}) {
  const { data, error } = await query
  if (error) return { message: messages[error.code] ?? NETWORK }
  return data.length ? { row: data[0] } : { message: NETWORK }
}

export const failed = { message: NETWORK }
