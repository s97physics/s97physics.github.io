import { createXlsx } from './office.js'

const clean = (text) => (text ?? '').normalize('NFC').replace(/\s+/g, ' ').trim()
const key = (text) => clean(text).toLowerCase()
// Tiêu đề cột: bỏ dấu câu và chữ "học sinh", ví dụ "Họ và tên học sinh (*)" → "họ và tên".
const header = (text) =>
  key(key(text).replace(/[^\p{L}\p{N} ]/gu, ' '))
    .replace(/ (của )?(học sinh|hs)$/, '')
    .trim()

const NAME = ['họ tên', 'họ và tên', 'ho ten', 'ho va ten']
const FAMILY = ['họ', 'họ đệm', 'họ và đệm', 'họ và tên đệm', 'họ tên đệm', 'họ lót', 'họ và tên lót', 'họ và chữ lót']
const CLASS = ['lớp', 'tên lớp', 'lop']
const ORDER = ['stt', 'tt', 'số tt', 'số thứ tự']

// Tìm dòng tiêu đề; phía trên có thể có tên trường, tên danh sách.
function findColumns(rows) {
  for (const [at, { cells }] of rows.entries()) {
    const headers = cells.map(header)
    const classAt = headers.findIndex((text) => CLASS.includes(text))
    const nameAt = headers.findIndex((text) => NAME.includes(text))
    const orderAt = headers.findIndex((text) => ORDER.includes(text))
    if (nameAt >= 0) {
      // Tiêu đề "Họ và tên" gộp hai ô: họ đệm ở cột này, tên ở cột kế bên không có tiêu đề.
      const next = nameAt + 1 < headers.length && !headers[nameAt + 1] ? [nameAt + 1] : []
      return { at, classAt, orderAt, nameAt: [nameAt, ...next] }
    }
    const familyAt = headers.findIndex((text) => FAMILY.includes(text))
    const givenAt = headers.indexOf('tên')
    if (familyAt >= 0 && givenAt >= 0) return { at, classAt, orderAt, nameAt: [familyAt, givenAt] }
  }
  return null
}

// Lấy họ tên và lớp từ các bảng trong file. Trả về { error } hoặc { rows: [{ where, name, className, noOrder }] }.
// className = null khi bảng không có cột Lớp; giáo viên chọn lớp trên màn hình.
export function readList(tables, classes) {
  const found = tables.map((table) => ({ ...table, columns: findColumns(table.rows) })).filter(({ columns }) => columns)
  if (!found.length) {
    return { error: 'Không thấy bảng nào có cột “Họ tên” hoặc “Họ và tên”. Hãy dùng file mẫu.' }
  }
  const rows = found.flatMap(({ name: sheet, rows: lines, columns: { at, classAt, orderAt, nameAt } }, index) => {
    // Mỗi trang tính một lớp, tên trang tính là tên lớp.
    const sheetClass = classes.find((item) => key(item.name) === key(sheet))?.name ?? null
    const prefix = found.length > 1 ? `${sheet || `Bảng ${index + 1}`}, dòng` : 'Dòng'
    return lines.slice(at + 1).flatMap(({ line, cells }) => {
      const name = clean(nameAt.map((column) => cells[column]).join(' '))
      const className = classAt < 0 ? sheetClass : clean(cells[classAt])
      // Bỏ dòng trống và dòng tiêu đề lặp lại ở đầu trang sau.
      if ((!name && !(classAt >= 0 && className)) || NAME.includes(header(name))) return []
      // Bảng có cột STT: dòng không có số thường là dòng tổng cộng, chữ ký ở cuối.
      const noOrder = orderAt >= 0 && !/\d/.test(cells[orderAt] ?? '')
      return [{ where: `${prefix} ${line}`, name, className, noOrder }]
    })
  })
  return rows.length ? { rows } : { error: 'Bảng chưa có học sinh nào dưới dòng tiêu đề.' }
}

// Đối chiếu với lớp và học sinh đã có. fallbackId: lớp giáo viên chọn cho các dòng không ghi lớp.
export function matchList(rows, classes, students, fallbackId) {
  const byName = new Map(classes.map((item) => [key(item.name), item]))
  const fallback = classes.find(({ id }) => id === fallbackId)
  const seen = new Set(students.map(({ name, classId }) => `${classId}|${key(name)}`))
  return rows.map((row) => {
    const found = row.className === null ? fallback : byName.get(key(row.className))
    const problem = !row.name
      ? 'Thiếu họ tên'
      : row.name.length > 100
        ? 'Họ tên dài quá 100 ký tự'
        : row.noOrder
          ? 'Không có số thứ tự'
          : found
            ? ''
            : row.className === null
              ? 'Chưa chọn lớp'
              : row.className
                ? `Chưa có lớp ${row.className}`
                : 'Thiếu lớp'
    const id = `${found?.id}|${key(row.name)}`
    const duplicate = !problem && seen.has(id)
    if (!problem) seen.add(id)
    return { ...row, className: found?.name ?? row.className ?? '', classId: found?.id, problem, duplicate }
  })
}

export const templateFile = (className = '10A1') =>
  createXlsx('Danh sách', [['Họ tên', 'Lớp'], ['Nguyễn Văn An', className], ['Trần Thị Bình', className]], [32, 14])

export const statusText = ({ disabled }) => (disabled ? 'Bị khóa' : 'Đang hoạt động')

// Không bao giờ có PIN trong file xuất: danh sách học sinh ở trình duyệt không chứa PIN.
export const studentsFile = (students) =>
  createXlsx(
    'Danh sách',
    [
      ['Mã học sinh', 'Họ tên', 'Lớp', 'Trạng thái'],
      ...students.map((student) => [student.code, student.name, student.className, statusText(student)]),
    ],
    [16, 32, 14, 20],
  )
