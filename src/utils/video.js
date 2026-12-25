const YOUTUBE = /^(www\.|m\.)?youtube\.com$/
const ID = /^[\w-]{6,}$/

// Đọc link YouTube hoặc Google Drive giáo viên dán vào.
// Trả về { url, embed } hoặc null: url để lưu, embed để đặt trong khung video.
// Địa chỉ nhúng luôn tự ghép từ mã video, không dùng thẳng link đã dán.
export function parseVideo(text) {
  const raw = (text ?? '').trim()
  let link
  try {
    link = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return null
  }
  const parts = link.pathname.split('/').filter(Boolean)

  if (link.hostname === 'youtu.be' || YOUTUBE.test(link.hostname)) {
    const id =
      link.hostname === 'youtu.be'
        ? parts[0]
        : ['shorts', 'live', 'embed'].includes(parts[0])
          ? parts[1]
          : link.searchParams.get('v')
    if (!ID.test(id ?? '')) return null
    return { url: `https://www.youtube.com/watch?v=${id}`, embed: `https://www.youtube-nocookie.com/embed/${id}` }
  }

  if (link.hostname === 'drive.google.com') {
    const id = parts[0] === 'file' ? parts[parts.indexOf('d') + 1] : link.searchParams.get('id')
    if (!ID.test(id ?? '')) return null
    // File Drive cũ cần thêm resourcekey mới xem được.
    const key = link.searchParams.get('resourcekey')
    const query = key ? `?resourcekey=${encodeURIComponent(key)}` : ''
    return {
      url: `https://drive.google.com/file/d/${id}/view${query}`,
      embed: `https://drive.google.com/file/d/${id}/preview${query}`,
    }
  }
  return null
}
