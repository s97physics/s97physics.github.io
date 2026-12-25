// Đọc bảng trong file Excel (.xlsx), Word (.docx) và tạo file Excel.
// Hai loại file này đều là gói zip chứa XML. Chỉ đọc chữ trong ô, không chạy công thức hay macro.
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

const MAX_BYTES = 10 * 1024 * 1024
const PARTS = /^(word\/document\.xml|xl\/(workbook|sharedStrings)\.xml|xl\/_rels\/workbook\.xml\.rels|xl\/worksheets\/[^/]+\.xml)$/

const all = (node, name) => [...node.getElementsByTagNameNS('*', name)]
const children = (node, name) => [...node.children].filter((child) => child.localName === name)

function parseXml(files, path) {
  if (!files[path]) return null
  const xml = new DOMParser().parseFromString(strFromU8(files[path]), 'application/xml')
  if (all(xml, 'parsererror').length) throw new Error('xml')
  return xml
}

// ---- Excel ----

// Chữ của một ô có thể chia thành nhiều đoạn định dạng; bỏ phần phiên âm (rPh).
const richText = (node) =>
  all(node, 't')
    .filter((t) => t.parentNode.localName !== 'rPh')
    .map((t) => t.textContent)
    .join('')

const columnOf = (ref) => [...ref.replace(/\d/g, '')].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1

function cellText(cell, shared) {
  const type = cell.getAttribute('t')
  if (type === 'inlineStr') return richText(cell)
  const value = children(cell, 'v')[0]?.textContent ?? ''
  return type === 's' ? (shared[Number(value)] ?? '') : type === 'e' ? '' : value
}

function readXlsx(files) {
  const targets = new Map(
    all(parseXml(files, 'xl/_rels/workbook.xml.rels'), 'Relationship').map((rel) => [
      rel.getAttribute('Id'),
      rel.getAttribute('Target').replace(/^(\/xl\/|\.\/)?/, 'xl/'),
    ]),
  )
  const strings = parseXml(files, 'xl/sharedStrings.xml')
  const shared = strings ? all(strings, 'si').map(richText) : []

  return all(parseXml(files, 'xl/workbook.xml'), 'sheet')
    .filter((sheet) => !/hidden/i.test(sheet.getAttribute('state') ?? ''))
    .flatMap((sheet) => {
      const id = [...sheet.attributes].find((attr) => attr.localName === 'id' && attr.prefix)?.value
      const xml = parseXml(files, targets.get(id))
      if (!xml) return []
      const rows = all(xml, 'row').map((row, index) => {
        const cells = []
        children(row, 'c').forEach((cell, at) => {
          const ref = cell.getAttribute('r')
          cells[ref ? columnOf(ref) : at] = cellText(cell, shared)
        })
        return { line: Number(row.getAttribute('r')) || index + 1, cells: Array.from(cells, (text) => text ?? '') }
      })
      return [{ name: sheet.getAttribute('name') ?? '', rows }]
    })
}

// ---- Word ----

function paragraphText(paragraph) {
  return [...paragraph.getElementsByTagNameNS('*', '*')]
    .map((node) => (node.localName === 't' ? node.textContent : /^(tab|br|cr)$/.test(node.localName) ? ' ' : ''))
    .join('')
}

function readDocx(files) {
  return all(parseXml(files, 'word/document.xml'), 'tbl').map((table) => ({
    name: '',
    rows: children(table, 'tr').map((row, index) => ({
      line: index + 1,
      cells: children(row, 'tc').flatMap((cell) => {
        const text = all(cell, 'p').map(paragraphText).join(' ')
        const span = Number(all(cell, 'gridSpan')[0]?.getAttributeNS(cell.namespaceURI, 'val')) || 1
        return [text, ...Array(Math.min(span, 50) - 1).fill('')]
      }),
    })),
  }))
}

// Trả về { tables: [{ name, rows: [{ line, cells }] }] } hoặc { error }.
export function readOffice(buffer) {
  const bytes = new Uint8Array(buffer)
  const starts = (...head) => head.every((byte, at) => bytes[at] === byte)
  if (starts(0x25, 0x50, 0x44, 0x46)) {
    return {
      error:
        'Chưa đọc được trực tiếp file PDF. Hãy mở file PDF bằng Word (Word tự chuyển thành bảng), lưu thành .docx rồi chọn lại.',
    }
  }
  if (starts(0xd0, 0xcf, 0x11, 0xe0)) {
    return {
      error:
        'File kiểu cũ (.doc, .xls) hoặc có đặt mật khẩu. Hãy mở bằng Word hoặc Excel, chọn Lưu thành .docx hoặc .xlsx rồi chọn lại.',
    }
  }
  if (!starts(0x50, 0x4b)) return { error: 'Hãy chọn file Excel (.xlsx) hoặc Word (.docx).' }
  try {
    const files = unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        if (!PARTS.test(name)) return false
        if (originalSize > MAX_BYTES) throw new Error('size')
        return true
      },
    })
    if (files['word/document.xml']) return { tables: readDocx(files) }
    if (files['xl/workbook.xml']) return { tables: readXlsx(files) }
    return { error: 'Hãy chọn file Excel (.xlsx) hoặc Word (.docx).' }
  } catch (error) {
    return error.message === 'size'
      ? { error: 'File quá lớn. Hãy chỉ giữ lại bảng danh sách rồi thử lại.' }
      : { error: 'File bị hỏng, không đọc được. Hãy mở và lưu lại bằng Word hoặc Excel rồi thử lại.' }
  }
}

// ---- Tạo file Excel ----

const escapeXml = (text) =>
  String(text)
    // oxlint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PACKAGE = 'http://schemas.openxmlformats.org/package/2006'
const TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml'

// rows: mảng các dòng, dòng đầu là tiêu đề. widths: độ rộng cột tính theo số ký tự.
// Mọi ô đều ghi dạng chữ, nên nội dung bắt đầu bằng "=" không bao giờ chạy như công thức.
export function createXlsx(sheetName, rows, widths) {
  const cols = widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`)
  const body = rows.map((cells, r) => {
    const items = cells.map(
      (text, c) =>
        `<c r="${String.fromCharCode(65 + c)}${r + 1}" t="inlineStr"${r ? '' : ' s="1"'}><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`,
    )
    return `<row r="${r + 1}">${items.join('')}</row>`
  })
  const parts = {
    '[Content_Types].xml': `<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${TYPE}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/></Types>`,
    '_rels/.rels': `<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `<styleSheet xmlns="${MAIN}"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${MAIN}"><cols>${cols.join('')}</cols><sheetData>${body.join('')}</sheetData></worksheet>`,
  }
  return zipSync(Object.fromEntries(Object.entries(parts).map(([path, xml]) => [path, strToU8(HEAD + xml)])))
}

export function downloadXlsx(filename, bytes) {
  const url = URL.createObjectURL(new Blob([bytes], { type: `${TYPE}.sheet` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
