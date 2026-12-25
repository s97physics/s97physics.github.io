import { supabase } from './supabase.js'
import { write } from './write.js'

export async function listAllNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, body, is_published, published_at')
    .order('published_at', { ascending: false })
  if (error) throw error
  return data
}

export function saveNotification(id, values) {
  const table = supabase.from('notifications')
  return write((id ? table.update(values).eq('id', id) : table.insert(values)).select('id'))
}

export const deleteNotification = (id) => write(supabase.from('notifications').delete().eq('id', id).select('id'))

// Tin đang đăng, cho trang chủ (kể cả khách) và trang học sinh.
export async function listNotices() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, body, published_at')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(5)
  if (error) throw error
  return data
}
