import { createClient } from '@supabase/supabase-js'

// Chỉ dùng hai biến CÔNG KHAI. Không bao giờ đặt service_role / secret key ở frontend.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseUrl = url

// null khi chưa cấu hình: trang công khai vẫn chạy, trang đăng nhập báo chưa sẵn sàng.
export const supabase = url && publishableKey ? createClient(url, publishableKey) : null
