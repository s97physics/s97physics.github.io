# S97 Physics

Website học Vật lí 10, 11, 12: https://s97physics.github.io/

Dự án đang xây dựng. Hiện có trang công khai, đăng nhập theo vai trò và khung giao diện cho học sinh, giáo viên. Bài giảng, bài luyện tập, đề kiểm tra và quản lý học sinh sẽ có ở các giai đoạn sau. Xem tiến độ ở [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Công nghệ

- Giao diện: React, Vite, React Router, CSS Modules; chạy trên GitHub Pages.
- Máy chủ: Supabase (đăng nhập, cơ sở dữ liệu, Edge Functions).

Thiết kế chi tiết: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Chạy trên máy

Cần Node.js 26.

1. Cài thư viện: `npm ci`
2. Tạo file `.env.local` ở thư mục gốc với hai biến công khai:

   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

3. Chạy: `npm run dev`, rồi mở http://localhost:5173

Chưa có hai biến này thì các trang công khai vẫn chạy, chỉ đăng nhập là chưa dùng được.

| Lệnh | Việc |
|---|---|
| `npm run lint` | Kiểm tra mã |
| `npm run build` | Tạo bản chạy thật trong `dist/` |

## Đưa lên website

Mỗi lần nhánh `main` thay đổi, GitHub Actions tự build và đưa lên website. Hai biến ở trên phải có trong **Settings → Secrets and variables → Actions → Variables**; thiếu hoặc sai loại khóa thì bản build dừng và website giữ nguyên bản cũ.

## Bảo mật

- Mọi thứ trong giao diện đều công khai. Chỉ dùng khóa `sb_publishable_…`; không bao giờ đưa khóa `service_role` hoặc `sb_secret_…` vào mã nguồn hay GitHub Variables.
- Không đưa `.env.local`, mật khẩu, PIN hay danh sách học sinh lên GitHub.
- Quyền truy cập do cơ sở dữ liệu quyết định, không dựa vào giao diện.
