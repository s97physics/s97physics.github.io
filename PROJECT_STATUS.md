# PROJECT STATUS – Physics Learning Website

> File này ghi lại tiến độ, kiến trúc, quyết định kỹ thuật và việc tiếp theo.
> Cập nhật sau mỗi giai đoạn.

| | |
|---|---|
| Repository | `s97physics/s97physics.github.io` (nhánh `main`) |
| Website | https://s97physics.github.io/ |
| Giai đoạn hiện tại | **GĐ1A, GĐ1B đã lên website thật (2026-12-26).** Đang làm GĐ2 (mục 6.2) |
| Cập nhật lần cuối | 2026-12-26 |

Tài liệu:
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): kiến trúc, database, đăng nhập, RLS, câu hỏi, chấm điểm
- [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md): thao tác trên Supabase Dashboard

---

## 1. Tiến độ

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| Chuẩn bị | Node.js, Git, Vite, GitHub Pages, GitHub Actions | ✅ Xong (commit `87a2454`) |
| 0 | Khảo sát và thiết kế | ✅ **Xong** (giáo viên xác nhận 2026-12-17): kiến trúc v3.2, quy định câu hỏi C1–C3 (tài liệu chưa commit) |
| Supabase | Phần A của SUPABASE_SETUP.md + `.env.local` | ✅ Xong (2026-12-17), xem mục 1.1 |
| 1A | Nền tảng và xác thực | ✅ Đã lên website thật (2026-12-26); chưa thử đăng nhập **học sinh** trên website thật |
| 1B | Quản lý lớp và học sinh | ✅ Đã lên website thật (2026-12-26) |
| 2 | Khóa học, quyền học bổ sung, bài học, học liệu, video, tiến độ, thông báo | 🔄 Kế hoạch ở mục 6.2, đã duyệt |
| 3 | Câu hỏi 3 dạng, đề, làm bài, chấm điểm, xem đáp án, nhắc bài chưa hoàn thành | ⬜ |
| 4 | Thời gian học, dashboard theo dõi, xuất Excel | ⬜ |
| 5 | Kiểm thử bảo mật / điện thoại / tải, tối ưu, xóa dữ liệu thử | ⬜ |

### 1.1. Thiết lập Supabase đã hoàn thành (2026-12-17)

| Việc | Người làm | Trạng thái |
|---|---|---|
| Tạo project Supabase (dev) | Giáo viên | ✅ |
| `.env.example` (mẫu) + `.env.local` (giá trị thật); `.env.local` được Git bỏ qua | Claude tạo file, giáo viên điền | ✅ Đã kiểm tra 5/5 mục đạt, không in giá trị |
| Tắt đăng ký công khai | Giáo viên | ✅ |
| Site URL `https://s97physics.github.io` | Giáo viên | ✅ |
| Redirect URLs (website + localhost) | Giáo viên | ✅ |
| Kiểm tra Rate Limits | Giáo viên | ✅ Đã kiểm tra. **Giữ nguyên mức hiện tại** cho tới khi có kết quả kiểm thử K11 (mục 6.1-E) |
| Tài khoản giáo viên đầu tiên (Authentication → Users) | Giáo viên | ✅ Chưa có quyền admin; cấp bằng SQL sau khi tạo bảng (SUPABASE_SETUP Bước 9) |

Còn cần giáo viên tự kiểm tra lại (không cần gửi thông tin):
- "Allow anonymous sign-ins" đang **tắt**.
- Nhà cung cấp **Email** đang **bật** (SUPABASE_SETUP Bước 4).

---

## 2. Hiện trạng mã nguồn

- **Git:** `main` và `giao-dien-s97` trên GitHub cùng ở `5bfc98c` (website thật chạy bản GĐ1A + GĐ1B). Nhánh `main` trên máy giáo viên chưa cập nhật theo.
  - **Chưa đưa lên Git:** `supabase/`, `docs/SUPABASE_SETUP.md`, `.env.example`.
- **Supabase (project dev VatLyTrucTuyen):** migration GĐ1A đã chạy; `student-login` và `admin-students` (đủ chức năng) đang hoạt động.
- **Công cụ:** Node.js 26.15, npm 11.21, React 19.3, Vite 8.4, oxlint 1.94, Supabase CLI 3.6.0.
- **Bridge:** LaunchAgent chạy 5 phút một lần, tự nhận Issue đã duyệt, chạy được lint và build.

Bảng dưới là kế hoạch ban đầu; `README.md` và `deploy.yml` đã sửa; file mẫu Vite đã xóa (2026-12-26).

| Thành phần | Xử lý ở GĐ1A |
|---|---|
| `vite.config.js` (`base: '/'`), `.gitignore`, `.oxlintrc.json` | Giữ |
| `.github/workflows/deploy.yml` | Giữ; thêm 2 biến `VITE_SUPABASE_*` |
| `package.json` | Giữ; thêm thư viện + bước tạo `404.html` |
| `index.html` | `lang="vi"`, tiêu đề tiếng Việt |
| `src/main.jsx` | Giữ; bọc Router + AuthProvider |
| `src/App.jsx`, `App.css`, `index.css`, `src/assets/*`, `public/icons.svg` | Thay bằng khung website (nội dung mẫu của Vite) |
| `README.md` | Thay bằng giới thiệu dự án |

---

## 3. Kiến trúc v3.1 (tóm tắt)

- **Frontend:**
  - React + Vite + React Router + CSS Modules + KaTeX, trên GitHub Pages.
  - `/student` và `/admin` tách biệt; giao diện làm bài riêng.
- **Backend:** Supabase. Không có server riêng.
  - Auth, PostgreSQL + RLS
  - Hàm SQL (làm bài, chấm điểm, tiến độ)
  - **2 Edge Function:** `student-login`, `admin-students`
  - Storage riêng tư
- **Đăng nhập học sinh:** mã + PIN.
  - Kiểm tra qua `student-login`: PIN băm bcrypt, khóa **từng tài khoản** sau 5 lần sai, kiểm soát tốc độ theo IP (không khóa IP).
  - Đúng thì nhận phiên Supabase Auth chuẩn. **Phải kiểm chứng trước** (mục 6, bước 1A-1).
- **Vai trò:** `admin` / `student` ở `profiles.role`; chỉ đổi được bằng SQL.
- **Quyền học khóa:** mặc định theo khối của lớp; giáo viên cấp thêm bằng `enrollments`.
- **Câu hỏi:**
  - Một đáp án (MCQ, 2–6 phương án, chỉ một đúng)
  - Đúng/Sai: **đúng 4 phát biểu a, b, c, d**; lưu riêng từng phát biểu; chấm theo số phát biểu đúng, tỷ lệ cố định của Bộ GD&ĐT: 0 / 0,1P / 0,25P / 0,5P / P (P = điểm tối đa giáo viên đặt cho câu)
  - Trả lời ngắn: đáp án chuẩn **tối đa 4 ký tự**, câu trả lời học sinh **tối đa 12 ký tự**; số nguyên/thập phân/âm, `,` hoặc `.`; **không** ký hiệu khoa học; sai số cho phép khi cần; so sánh bằng số thập phân chính xác ở server
  - Không có tự luận. Chấm điểm ở server; đáp án, lời giải không gửi xuống trình duyệt trước khi được xem
- **Đáp án:** luyện tập xem ngay sau khi nộp; đề kiểm tra xem sau khi giáo viên đóng đề. Hình lời giải riêng tư.

### 3.1. Danh sách bảng cuối cùng: 19 bảng

| GĐ | Bảng | Chức năng |
|---|---|---|
| **1** | `profiles` | Mọi tài khoản: họ tên, vai trò `admin`/`student` |
| **1** | `classes` | Lớp (`11A1`) và khối |
| **1** | `students` | Mã học sinh, lớp, trạng thái hoạt động/khóa |
| **1** | `student_credentials` | PIN đã băm, thời điểm hết khóa tạm (chỉ Edge Function truy cập) |
| **1** | `login_events` | Mỗi lần đăng nhập đúng/sai: đếm sai, kiểm soát tốc độ IP, lịch sử đăng nhập |
| 2 | `courses` | Vật lí 10, 11, 12 |
| 2 | `enrollments` | **Chỉ** các quyền học bổ sung ngoài khối |
| 2 | `lessons` | Bài học: video, thứ tự, ẩn/hiện |
| 2 | `lesson_resources` | Lý thuyết, bài tập, đáp án (PDF / link / văn bản) |
| 2 | `lesson_progress` | Bài đã mở / đã hoàn thành |
| 2 | `notifications` | Thông báo đơn giản trên trang chủ và trang học sinh |
| 3 | `questions` | Ngân hàng câu hỏi (phần đề) |
| 3 | `question_items` | Phương án A–D… / đúng 4 phát biểu a–d |
| 3 | `question_keys` | Đáp án, sai số, lời giải, hình lời giải (ẩn) |
| 3 | `assessments` | Bài luyện tập và đề kiểm tra (`kind`) |
| 3 | `assessment_questions` | Câu hỏi trong đề, điểm từng câu |
| 3 | `attempts` | Lượt làm bài: thời gian, điểm, số câu đúng/sai/trống |
| 3 | `attempt_answers` | Câu trả lời và kết quả từng câu |
| 4 | `learning_sessions` | Thời gian học thực tế |

---

## 4. Quyết định kỹ thuật

### 4.1. Đã chốt ở v3.1 (giáo viên xác nhận X1–X7)

| # | Quyết định | Thay đổi so với v3 |
|---|---|---|
| X1 | Đăng nhập học sinh qua Edge Function `student-login`, **kiểm chứng trên project thật trước** (nay là K1–K13 và KV1–KV5, ARCHITECTURE 5.8). Không đạt thì dừng và báo cáo phương án thay thế, **không tự đổi** | Thêm bước kiểm chứng bắt buộc |
| X2 | Sai 5 lần → khóa **tài khoản** 15 phút. Theo IP chỉ **giới hạn tốc độ** (120 lượt/phút, quá thì đợi vài giây), **không khóa IP**. Supabase: giữ mặc định giới hạn mật khẩu; giới hạn xác minh phiếu đăng nhập **giữ nguyên cho tới khi có kết quả K11** | Bỏ "khóa IP sau 30 lần sai" |
| X3 | Quyền học theo khối + `enrollments` chỉ lưu ngoại lệ | Thêm lại `enrollments` (18 → 19 bảng) |
| X4 | Trả lời ngắn: số nguyên/thập phân, âm, `,` hoặc `.`; đáp số chuẩn + sai số; không giới hạn khoảng giá trị. **Bổ sung 2026-12-17 (chính thức):** đáp án chuẩn tối đa 4 ký tự; câu trả lời học sinh tối đa 12 ký tự; không ký hiệu khoa học | Giữ nguyên; thêm giới hạn 4 / 12 ký tự |
| X5 | Luyện tập: xem điểm, đáp án, lời giải ngay. Đề kiểm tra: ngay sau nộp chỉ thấy điểm và số câu đúng/sai/trống; đáp án và lời giải sau khi đóng đề. Học sinh không đọc trực tiếp `attempt_answers` | Thêm quy tắc + bỏ quyền đọc trực tiếp `attempt_answers` |
| X6 | Hình đề bài và lời giải: bucket **riêng tư** `question-media`, kiểm tra quyền, link tạm thời; thêm `question_keys.solution_image_path` | Bỏ bucket công khai |
| X7 | `notifications` đơn giản cho học sinh. **Nhắc giáo viên** học sinh chưa hoàn thành bài luyện tập bắt buộc: ô "Cần nhắc nhở" + số đếm trên menu admin, **tính trực tiếp**, không thêm bảng, không thời gian thực | Thêm chức năng nhắc giáo viên (GĐ3) |

### 4.2. Giữ nguyên từ các bản trước

| Quyết định | Lý do |
|---|---|
| Không server riêng; React + Vite + React Router + Supabase + GitHub Pages | Đã thống nhất |
| Gộp luyện tập và kiểm tra vào `assessments` | Một bộ máy làm bài |
| Tách đề bài và đáp án; học sinh chỉ nhận đề qua RPC | Bảo mật đáp án |
| `admin`/`student` ở `profiles.role`, chỉ đổi bằng SQL; 3 lớp bảo vệ | Phân quyền |
| Mã `HS` + khối + 3 số; email nội bộ; PIN chỉ hiện một lần | Đã thống nhất |
| Đúng/Sai cố định 4 phát biểu a–d, chấm theo tỷ lệ chính thức của Bộ GD&ĐT × điểm tối đa P | Giáo viên chốt 2026-12-17 (C1, C2 đã xác nhận) |
| `BrowserRouter` + `404.html`; CSS Modules; KaTeX; video bằng link | Đã thống nhất |
| Heartbeat chỉ tính khi tab hiển thị và có thao tác | Đo thời gian học thật |
| ~~1 project dev; project production sạch ở GĐ5~~ → **dùng luôn project hiện tại, xóa dữ liệu thử trước khi cấp tài khoản thật** (G3, 2026-12-26) | Không phải chuyển bài giảng, PDF và cấp lại PIN |

### 4.3. Lịch sử điều chỉnh v2 → v3

Những gì đã bỏ hoặc gộp ở v3, theo nguyên tắc "chỉ làm đúng phạm vi đã yêu cầu":
- **Gộp bảng:** phương án và phát biểu thành `question_items`; đáp án và kết quả Đúng/Sai thành mảng 4 phần tử.
- **Bỏ khỏi câu hỏi:** dạng khoa học, làm tròn tự động, sai số %, thang điểm tùy chọn, mức độ câu hỏi.
- **Bỏ khỏi đề:** xáo câu, rút câu ngẫu nhiên, lịch mở đề.
- **Bỏ khác:** năm học, chế độ "tài liệu hiện sau luyện tập", tự đăng xuất sau 60 phút, thông báo theo đối tượng.
- **Đơn giản hóa:** `services/` dạng file phẳng.

Chi tiết lý do ở ARCHITECTURE.md mục 4.2.

### 4.4. Nguyên tắc bắt buộc (giáo viên xác nhận lần cuối)

| # | Nguyên tắc | Ở đâu trong ARCHITECTURE.md |
|---|---|---|
| N1 | Chỉ 3 dạng câu hỏi: một đáp án (MCQ); Đúng/Sai đúng 4 phát biểu a–d; trả lời ngắn (đáp án chuẩn tối đa 4 ký tự, câu trả lời học sinh tối đa 12 ký tự; số nguyên/thập phân, có thể âm, `,` hoặc `.`; không ký hiệu khoa học, phân số, chữ). Không thêm dạng khác, không tự luận. *(Chốt chính thức 2026-12-17)* | 7.1, 8.3 |
| N2 | Trả lời ngắn: giáo viên nhập đáp án chuẩn (tối đa 4 ký tự, vượt thì báo lỗi, không tự cắt) + sai số khi cần. Máy chủ kiểm tra lại định dạng câu trả lời, **chuẩn hóa `,` → `.` trước khi chuyển sang `numeric`**, rồi so sánh bằng `numeric` (số thập phân chính xác). Câu trống lưu `NULL`, không bao giờ tính đúng. Không làm tròn tự động, không sai số %, không xử lý số phức tạp | 7.2, 8.3 |
| N3 | Đúng/Sai: cố định 4 phát biểu a–d, không thêm/bớt; chấm theo số phát biểu đúng trong 4: điểm = P × tỷ lệ cố định của Bộ GD&ĐT (0 / 0,1 / 0,25 / 0,5 / 1), P do giáo viên đặt từng câu; giáo viên không sửa được tỷ lệ; không chia đều, không thang tự đặt. Nguồn: Cục Quản lý chất lượng, "Cấu trúc định dạng đề thi tốt nghiệp THPT từ năm 2025" (tài liệu chuyên môn, không phải văn bản quy phạm pháp luật) | 7.1, 7.4, 8.2 |
| N4 | Kiểm chứng `student-login` trước khi làm giao diện: cấp phiên hợp lệ, giữ phiên khi tải lại, đăng xuất thu hồi phiên. Không đạt hoặc không có cách triển khai rõ ràng thì dừng, báo cáo; **không tự làm giải pháp phức tạp hơn** | 5.8 |
| N5 | Giai đoạn 1 chỉ gồm các mục GĐ1A, GĐ1B ở mục 6 dưới đây | — |
| N6 | Không tự mở rộng kiến trúc, thêm bảng, thêm chức năng; ưu tiên đơn giản, dễ quản trị | 1 |

**C1–C3 về câu hỏi đã được giáo viên xác nhận** (2026-12-17, ARCHITECTURE 7.4). Không còn quyết định kiến trúc câu hỏi nào chờ xác nhận.

---

## 5. Kế hoạch kiểm chứng đăng nhập (đầu GĐ1A)

1. Giáo viên làm Phần A của SUPABASE_SETUP.md, sau đó Bước 8–9 (CLI, cấp quyền admin).
2. Claude tạo migration GĐ1 (5 bảng + RLS) và triển khai:
   - `student-login`
   - `admin-students`, **chỉ** chức năng "tạo học sinh"
3. Claude dựng **trang thử nghiệm tối giản**:
   - Chỉ chạy trên máy (`npm run dev`).
   - Không commit, không deploy, xóa sau khi kiểm chứng.
4. Giáo viên tự đăng nhập admin trên trang đó. Claude tạo **1 lớp thử + 2 học sinh thử nghiệm**.
5. Chạy **K1–K13 và KV1–KV5** (ARCHITECTURE.md 5.8, đúng thứ tự ghi ở đó; K11 = nhiều học sinh đăng nhập đồng thời, mục 6.1-E):
   - Tạo tài khoản
   - Đăng nhập; tải lại trang; đọc dữ liệu được bảo vệ; gia hạn phiên
   - Đăng xuất; đăng nhập lại
   - Khóa sau 5 lần sai; gọi thẳng Auth bằng PIN thất bại; email nội bộ được chấp nhận
6. Báo cáo kết quả từng bước:
   - **Đạt** → làm tiếp GĐ1A.
   - **Không đạt** → dừng, báo nguyên nhân và phương án thay thế, chờ giáo viên chọn.

---

## 6. Phạm vi Giai đoạn 1

### GĐ1A – Nền tảng và xác thực

| # | Việc | Ghi chú |
|---|---|---|
| 1A-1 | **Kiểm chứng đăng nhập** (mục 5) | Bắt buộc làm trước; không làm giao diện đăng nhập trước khi đạt |
| 1A-2 | Tài khoản admin (giáo viên) + 2 học sinh thử nghiệm | Học sinh thử chỉ ở project dev |
| 1A-3 | Database GĐ1: 5 bảng, trigger tạo `profiles` (luôn `student`), `has_live_session()`, `is_admin()`, `is_active_student()`, `get_my_access()`, `verify_student_pin()`, `confirm_student_session()`, `set_student_pin()`, `next_student_code()`, RLS cả 5 bảng (đúng như migration `20261217010000_gd1a_auth.sql`) | |
| 1A-4 | Edge Function `student-login` hoàn chỉnh (khóa theo tài khoản, tốc độ IP) | `admin-students` mới chỉ có "tạo" |
| 1A-5 | Giao diện cơ bản: cài `react-router`, `@supabase/supabase-js`; bỏ nội dung mẫu Vite; `tokens.css` (navy / tím / vàng cam); **nền sáng/tối**; `PublicLayout`, `StudentLayout`, `AdminLayout`; `404.html` | |
| 1A-6 | Trang chủ: logo, tên, giới thiệu, 3 thẻ Vật lí 10/11/12, thông tin giáo viên | Thông báo có ở GĐ2 |
| 1A-7 | `/login`: tab Học sinh (mã + PIN) / Giáo viên (email + mật khẩu); chỉ **thông báo chung** khi sai hoặc bị giới hạn: không báo số lần còn lại, ngưỡng hay giờ hết khóa (P5, ARCHITECTURE 5.3). **Chống gửi trùng (giáo viên chốt 2026-12-18):** khóa nút "Đăng nhập" ngay khi bấm, hiện trạng thái đang xử lý, chỉ mở lại khi yêu cầu xong hoặc thất bại, không để gửi nhiều yêu cầu liên tiếp | Chỉ làm sau khi 1A-1 đạt |
| 1A-8 | Điều hướng theo vai trò: `admin` → `/admin`, `student` → `/student`; `RequireRole`; `/forbidden`; Đăng xuất | |
| 1A-9 | `/student` và `/admin` dạng khung (lời chào, họ tên; các mục sau ghi "Sẽ có ở giai đoạn sau") | |
| 1A-10 | Triển khai: biến môi trường trong workflow; `index.html` tiếng Việt; `README.md`; `.env.example` | Chỉ commit/push khi được phép |

**Kiểm tra cuối GĐ1A:**

| Kiểm tra | Kỳ vọng |
|---|---|
| `npm run lint`, `npm run build` | Không lỗi |
| Giao diện máy tính / điện thoại; sáng / tối | Hiển thị đúng |
| Học sinh đăng nhập → `/student`; giáo viên → `/admin` | Đúng |
| Học sinh gõ tay `/admin` | Chuyển `/forbidden` |
| Học sinh gọi API đọc `students` / `classes` / `student_credentials` / `login_events` | Không thấy gì (thông tin của mình chỉ qua `get_my_access()`) |
| Học sinh gọi `admin-students` | Bị từ chối |
| Học sinh UPDATE `profiles.role` | Bị từ chối |
| Đăng ký tài khoản mới qua API | Bị từ chối |
| Sai PIN 5 lần | Chỉ tài khoản đó bị khóa 15 phút; tài khoản khác cùng máy vẫn đăng nhập được |
| Gửi đăng nhập dồn dập từ một IP | Bị yêu cầu đợi, không bị khóa |
| Đăng xuất rồi bấm Quay lại / tải lại | Không vào lại được |
| Mã nguồn và GitHub | Không có `service_role` / secret key |

### GĐ1B – Quản lý học sinh

| # | Việc |
|---|---|
| 1B-1 | `admin-students` đủ chức năng: tạo, import, sửa, cấp PIN mới, mở khóa tạm, khóa/mở tài khoản, xóa |
| 1B-2 | `/admin/classes`: thêm, sửa, xóa lớp (không xóa lớp còn học sinh) |
| 1B-3 | `/admin/students`: danh sách, tìm theo tên/mã, lọc theo lớp |
| 1B-4 | Thêm học sinh (mã và PIN tự sinh), sửa họ tên/lớp |
| 1B-5 | Khóa / mở khóa tài khoản (mặc định thay cho xóa); mở khóa tạm (do nhập sai); xóa vĩnh viễn **chỉ khi chưa có dữ liệu học tập** (xác nhận hai lần; ARCHITECTURE 5.5.1) |
| 1B-6 | Cấp lại PIN (PIN hiện một lần) |
| 1B-7 | Import Excel/Word (mẫu `Họ tên, Lớp`, báo dòng lỗi); export Excel, in/lưu PDF (không có PIN) |
| 1B-8 | In / tải phiếu đăng nhập (mã + PIN) sau khi tạo hoặc cấp lại PIN |
| 1B-9 | `/admin`: tổng số học sinh, số đang hoạt động / bị khóa, số theo lớp |

#### Kế hoạch chi tiết GĐ1B (2026-12-26, **ĐÃ DUYỆT**)

**Nguyên tắc:** không thêm bảng. Dự kiến không cần migration; nếu Bước 10a cho thấy cần thì dừng, trình riêng. Website thật dùng chung project Supabase đang phát triển, nên triển khai `admin-students` có tác dụng ngay với website thật: giữ nguyên thao tác `create`, giữ bản cũ để quay lại.

| Bước | Việc | Cần giáo viên |
|---|---|---|
| 10a ✅ | Mở quyền thư mục `supabase/` cho Claude. Đọc (không sửa) migration và hàm hiện có, xác nhận quyền ghi `students`, ràng buộc xóa lớp, cách đọc `locked_until` | ✋ Tự sửa quy tắc quyền trên máy |
| 10b ✅ | Viết thêm 7 thao tác của `admin-students` (bảng dưới) và kiểm thử trên máy | |
| 10c ✅ | Triển khai `admin-students`; chạy lại K12 qua hàm bằng học sinh thử | ✋ Cho phép triển khai và ghi dữ liệu thử; đăng nhập giáo viên |
| 11a ✅ | `/admin/classes`: thêm, sửa, xóa lớp; số học sinh mỗi lớp; không xóa lớp còn học sinh | |
| 11b ✅ | `/admin/students`: danh sách, tìm theo tên/mã, lọc theo lớp; thêm, sửa; cấp PIN, mở khóa tạm, khóa/mở, xóa | |
| 11c ✅ | Phiếu đăng nhập khổ A4: địa chỉ website, họ tên, lớp, mã, PIN | ✋ Duyệt mẫu phiếu |
| 12a ✅ | Nhập Excel/Word (thư viện `fflate`; xem trước, báo dòng lỗi, rồi mới tạo); xuất Excel, in/lưu PDF, không có PIN | |
| 12b ✅ | Tổng quan `/admin`: tổng số, đang hoạt động, bị khóa, số theo lớp | |
| 12c ✅ | Kiểm tra cuối GĐ1B (danh sách dưới) | |
| ⛔ 3 | Báo cáo | ✋ Cho phép commit, push, đưa lên website thật; quyết định giữ hay xóa tài khoản thử |

| Thao tác | Quy tắc ở máy chủ |
|---|---|
| `update` | Chỉ họ tên và lớp. Đổi lớp **không** đổi mã học sinh |
| `reset_pin` | PIN mới, PIN và phiên cũ hết hiệu lực ngay, xóa khóa tạm. Tối đa 30 lần / 10 phút, đếm số học sinh được cấp lại theo `pin_updated_at` (tính cả `enable`, không tính lúc tạo tài khoản) |
| `unlock` | Bỏ khóa tạm, giữ PIN. Đặt `locked_until` về quá khứ (không để trống) để các lượt sai cũ không bị đếm lại |
| `disable` | `status = 'disabled'` trước, rồi chặn trong Auth |
| `enable` | Bỏ chặn Auth, cấp PIN mới, sau cùng mới `active` |
| `delete` | Từ chối nếu có dữ liệu học tập (ARCHITECTURE 5.5.1); giao diện xác nhận hai lần, máy chủ yêu cầu gửi kèm đúng mã học sinh |
| `locks` | Trả danh sách học sinh đang bị khóa tạm; không trả dữ liệu PIN |

**Chi tiết giao diện:**
- PIN chỉ nằm trong bộ nhớ trang, không lưu vào trình duyệt; cảnh báo khi rời trang mà chưa in.
- Nhập danh sách: gọi `create` cho từng em, có thanh tiến độ. Em nào lỗi thì báo riêng, em đã tạo vẫn giữ và in được phiếu. Lớp chưa có → báo lỗi dòng, không tự tạo lớp. Trùng họ tên trong cùng lớp → cảnh báo.
- File mẫu và file xuất có dấu tiếng Việt mở đúng bằng Excel; ô bắt đầu bằng `=`, `+`, `-`, `@` được vô hiệu hóa công thức khi xuất.

**Đã duyệt thêm:** hiện 10 lần đăng nhập gần nhất trong trang từng học sinh (dữ liệu `login_events` có sẵn).

**Lưu ý:** dùng luôn project hiện tại làm bản chính thức (G3, mục 6.2); xóa dữ liệu thử trước khi cấp tài khoản thật.

**Kiểm tra cuối GĐ1B:**
- Học sinh hoặc người chưa đăng nhập gọi mọi thao tác của `admin-students` đều bị từ chối (403/401).
- Nhập Excel/Word tạo đúng mã, đúng lớp; dòng lỗi được báo rõ.
- Export không chứa PIN.
- PIN cũ hết hiệu lực sau khi cấp lại.
- Học sinh bị khóa không đăng nhập được, và phiên cũ không đọc được dữ liệu.
- Mở khóa tạm có tác dụng ngay.
- Xóa vĩnh viễn bị từ chối khi học sinh đã có dữ liệu học tập (kiểm thử khi có bảng GĐ2–4); "Khóa" giữ nguyên dữ liệu.
- `lint`, `build` không lỗi; giao diện đúng trên điện thoại.

### Không làm trong Giai đoạn 1
Khóa học, quyền học bổ sung, bài giảng, học liệu, thông báo, ngân hàng câu hỏi, đề thi, làm bài, thời gian học, thống kê tiến độ.

---

## 6.1. Kế hoạch triển khai GĐ1A chi tiết – bản cập nhật 2026-12-17 (ĐÃ DUYỆT; các bước ở mục F)

GĐ1A gồm 6 bước, có **2 điểm dừng bắt buộc (⛔)**. Không cài đặt, tạo migration, triển khai hay viết code khi kế hoạch này chưa được duyệt. Không commit, push hay deploy khi chưa được phép.

### A. Cách học sinh đăng nhập (giải thích cụ thể)

**Học sinh chỉ nhập mã học sinh + PIN cố định do giáo viên cấp.**
- Không email cá nhân, không đăng ký công khai.
- Không có mã nào gửi qua email/SMS.
- PIN **không thay đổi** cho tới khi giáo viên cấp lại.

> **Bản v3.2 (2026-12-17, đã duyệt):** phiếu được đổi lấy phiên **ngay tại máy chủ**, rồi kiểm tra lại PIN trước khi trả phiên (đóng khe hở đăng nhập trùng lúc cấp PIN). Chi tiết: ARCHITECTURE.md mục 5.2 và 5.7.

```
TRÌNH DUYỆT                      EDGE FUNCTION student-login (máy chủ)        DATABASE / SUPABASE AUTH

HS11001 + 8 số PIN  ───────────► ① Đọc IP người gửi
                                 ② verify_student_pin(mã, PIN, IP) ─────────► khóa dòng PIN; kiểm tra khóa tạm,
                                                                              tốc độ IP; so bcrypt; ghi lần sai
                                    ◄──────────────────────────────────────── ĐÚNG (kèm pin_version) / SAI / KHÓA
                                 ③ generateLink → "phiếu vào cửa" ──────────► Supabase Auth (không gửi email)
                                 ④ verifyOtp(phiếu) ngay tại máy chủ ───────► Supabase Auth tạo PHIÊN
                                 ⑤ confirm_student_session(pin_version, ─────► khóa dòng PIN; PIN vẫn như ở ②?
                                    session_id)                               → ghi login_events(session_id)
                                    sai → đăng xuất phiên vừa tạo, báo lỗi
◄── đúng: trả access + refresh token
⑥ supabase.auth.setSession(token), gọi get_my_access() → vào /student
```

**Làm rõ về "phiếu vào cửa" (mã dùng-một-lần):**
- Đây **không phải** cơ chế thay thế PIN, và học sinh **không bao giờ nhìn thấy, không gõ** phiếu này.
- Nó chỉ là bước nội bộ, tự động, diễn ra trong cùng một lần bấm "Đăng nhập", và (từ v3.2) **không rời máy chủ**. Mục đích là chuyển kết quả "PIN đúng" từ Edge Function sang Supabase Auth.
- Lý do cần bước này: Supabase Auth không có lệnh "tạo phiên cho user X" dùng trực tiếp được. Chức năng `generateLink` + `verifyOtp` là cách **có sẵn và chính thức** để máy chủ cấp phiên cho một user đã được xác thực bằng cách riêng (ở đây là PIN).
- Phiếu chỉ được cấp **sau khi PIN đúng**, ngẫu nhiên và dùng một lần. Lấy được phiếu cũng không dò được PIN.

**Vì sao không dùng PIN làm mật khẩu Supabase Auth:** khi đó ai cũng có thể gửi PIN thẳng vào Supabase Auth, **đi vòng qua** bước đếm sai và khóa tạm. Vì vậy mật khẩu Auth của học sinh là chuỗi ngẫu nhiên 64 ký tự, sinh ra rồi bỏ đi ngay; không ai biết, kể cả giáo viên.

**Phương án dự phòng** (chỉ dùng nếu kiểm chứng thất bại **và** giáo viên đồng ý):
- Mật khẩu Auth được tạo từ PIN + một khóa bí mật nằm trên máy chủ.
- Edge Function tự đăng nhập phía máy chủ rồi trả phiên về trình duyệt (`setSession`).
- Rủi ro: mọi lần đăng nhập sẽ đi từ IP của máy chủ, có thể chạm giới hạn đăng nhập theo IP của Supabase. **Không tự làm** phương án này.
- Ghi chú v3.2: luồng chính cũng đổi phiếu ở máy chủ nên có cùng rủi ro giới hạn theo IP máy chủ (R2). Nếu K11 không đạt, phương án thay thế: trình duyệt tự đổi phiếu rồi gọi `student-login` lần hai kèm PIN để xác nhận phiên (vẫn dùng `confirm_student_session`).

### B. Phân quyền `admin-students` (kiểm tra ở máy chủ)

Mỗi lời gọi phải qua đủ 4 lớp kiểm tra, **trước khi** làm bất cứ việc gì:

| Lớp | Kiểm tra | Nếu sai |
|---|---|---|
| 1 | Cổng Supabase yêu cầu JWT hợp lệ (`verify_jwt = true`) | 401 |
| 2 | Hàm gọi `is_admin()` **bằng chính JWT của người gọi**: database kiểm tra chữ ký JWT và phiên còn hiệu lực (`has_live_session()`) | 401 |
| 3 | Cùng lệnh đó kiểm tra `profiles.role = 'admin'` **từ database** (không đọc vai trò do trình duyệt gửi lên) | 403 |
| 4 | Kiểm tra dữ liệu đầu vào (họ tên, lớp tồn tại…) | 400 |

- Hệ thống chỉ có **một vai trò quản trị là `admin`**, dành cho giáo viên. Không có vai trò `teacher` riêng.
- Học sinh có phiên đăng nhập hợp lệ vẫn bị chặn ở lớp 3. Không có đường nào khác để tạo hoặc quản lý tài khoản, vì bảng `students` và `student_credentials` không cho học sinh ghi.

### C. Bảo mật PIN

| Yêu cầu | Cách làm |
|---|---|
| Không lưu PIN dạng văn bản | Chỉ lưu `pin_hash` (bcrypt qua `pgcrypto`) trong `student_credentials`. Bảng này **không có chính sách RLS nào**, nên chỉ máy chủ đọc được |
| PIN chỉ hiện một lần | Trả về cho giáo viên ngay khi tạo / cấp lại; không lưu, không ghi log |
| Không có `service_role` ở frontend | Khóa quản trị chỉ tồn tại trong môi trường Edge Function do Supabase tự cấp |
| Giới hạn thử PIN | Theo tài khoản: sai 5 lần / 15 phút → khóa **tài khoản đó** 15 phút. Theo IP: tối đa 120 lượt / phút, vượt thì đợi vài giây, **không khóa IP** |
| Đăng nhập sai nhiều lần | **Đã chốt (P5):** không hiển thị số lần còn lại, không tiết lộ ngưỡng hay giờ hết khóa; chỉ thông báo chung (ARCHITECTURE 5.3). Giáo viên thấy trạng thái khóa và có thể mở khóa (GĐ1B) |
| **Bảo vệ thao tác cấp lại PIN** (GĐ1B) | Chỉ admin (4 lớp ở mục B). Giao diện bắt xác nhận. PIN cũ **hết hiệu lực ngay**. **Mọi phiên đang mở** của học sinh đó bị từ chối ngay nhờ `pin_updated_at` mới (không ghi vào bảng của Supabase Auth). Mở lại tài khoản bị tạm ngưng = cấp PIN mới. Giới hạn 30 lần cấp lại / 10 phút cho mỗi admin, phòng khi phiên admin bị lạm dụng |
| Thông báo lỗi | Không tiết lộ "mã không tồn tại" hay "PIN sai": chỉ thông báo chung (câu chữ ở ARCHITECTURE 5.3); chi tiết từ `verify_student_pin` không được chuyển xuống trình duyệt |

### D. Database GĐ1A: cấu trúc tối thiểu

5 bảng ở GĐ1A (`profiles`, `classes`, `students`, `student_credentials`, `login_events`) **chỉ phục vụ xác thực và phân quyền**. Đây **không phải** database hoàn chỉnh của website.

14 bảng còn lại được thêm dần bằng migration mới ở các giai đoạn sau, đúng thiết kế đã duyệt (mục 3.1):

| GĐ | Bảng | Chức năng |
|---|---|---|
| 2 | `courses`, `enrollments`, `lessons`, `lesson_resources`, `lesson_progress`, `notifications` | Khóa học, bài giảng, học liệu, tiến độ |
| 3 | `questions`, `question_items`, `question_keys`, `assessments`, `assessment_questions`, `attempts`, `attempt_answers` | 3 dạng câu hỏi, đề thi, bài làm |
| 4 | `learning_sessions` | Thời gian học |

### E. Rate Limits: kiểm thử trước, chỉnh sau

**Không thay đổi giới hạn hiện tại** của Supabase cho tới khi có kết quả kiểm thử. Con số 100 lượt / 5 phút trong tài liệu trước **chỉ là dự kiến**.

Kiểm thử **K11 – Nhiều học sinh đăng nhập đồng thời từ cùng một mạng** (thực hiện ở Bước 6, mục F):
- Tất cả yêu cầu gửi từ **cùng một máy / một IP**, mô phỏng phòng máy trường.
- Dùng **2 tài khoản thử**. Giới hạn của Supabase tính theo IP chứ không theo tài khoản, nên đăng nhập lặp lại bằng 2 tài khoản phản ánh đúng tình huống nhiều học sinh khác nhau.

| Kịch bản | Mô phỏng | Ghi nhận |
|---|---|---|
| K11a | 40 lượt đăng nhập đúng trong 1 phút | Số lượt thành công / bị từ chối, lỗi gì, ở tầng nào |
| K11b | 80 lượt trong 2 phút (2 lớp) | Như trên |
| K11c | 40 lượt đúng + 10 lượt sai PIN xen kẽ | Học sinh nhập đúng **không** bị ảnh hưởng bởi lượt sai của bạn khác |
| K11d | Sau khi bị giới hạn | Bao lâu thì đăng nhập lại được |

Tầng nào chặn, ở mức bao nhiêu:
- Giới hạn tốc độ IP của `student-login`.
- Giới hạn "Token verifications" của Supabase.
- Giới hạn gọi Edge Function.

Sau K11, Claude **báo cáo số liệu và đề xuất** mức giới hạn. **Giáo viên tự quyết định và tự chỉnh** trên Dashboard.

### F. Các bước thực hiện (kế hoạch đã duyệt 2026-12-17)

Ký hiệu: ✋ cần giáo viên cho phép trước; ⛔ dừng để giáo viên và ChatGPT rà soát.

| Bước | Việc | Claude | Giáo viên |
|---|---|---|---|
| 0 | Rà soát, đồng bộ tài liệu; lập danh sách file cho commit đầu | ✅ Xong (2026-12-17) | ✋ Cho phép commit/push tài liệu (chưa cho phép) |
| 1 | Chạy migration lên project dev — ✅ Xong (2026-12-17) | `npx supabase db push` | ✋ Cho phép; tự gõ mật khẩu database nếu được hỏi |
| 2 | Kiểm tra sau migration (P4, V2) — ✅ Xong (2026-12-17) | Truy vấn **chỉ đọc**, `db advisors`; không đạt thì dừng | Đọc báo cáo |
| 3 | Trang thử tối giản (chỉ trên máy, Git bỏ qua) — ✅ Xong (2026-12-17) | Dựng trang; cài `@supabase/supabase-js` | Tự đăng nhập tài khoản giáo viên |
| 4 | KV3 → cấp quyền admin → KV1 (cùng một phiên) — ✅ Xong, KV3 + KV1 đạt (2026-12-17) | Kiểm KV3, KV1; chuẩn bị lệnh SQL | Chạy lệnh SQL cấp quyền trong SQL Editor (SUPABASE_SETUP Bước 9) |
| 5 | Viết, triển khai `student-login`, `admin-students` (chỉ "tạo") — ✅ Xong (2026-12-18) | Viết, trình bày, triển khai bằng CLI | ✋ Cho phép triển khai; thêm secret `ALLOWED_ORIGIN` |
| 6 | Tạo 1 lớp thử + 2 học sinh thử; chạy K1–K13, KV2, KV4, KV5 — ✅ Xong (2026-12-18), xem nhật ký | Chạy kiểm thử (K12, K13 ghi dữ liệu thử qua `db query`) | ✋ Cho phép tạo/ghi dữ liệu thử trên project dev |
| ⛔ 1 | Báo cáo kiểm chứng đăng nhập + số liệu K11. Không đạt thì dừng, nêu phương án — ✅ **Đã giải quyết** (2026-12-18): giáo viên nâng Token verifications lên 150 lượt/5 phút; K11 đạt | Báo cáo | Duyệt; tự chỉnh Rate Limits nếu cần |
| 7 | Nội dung trang chủ | — | Cung cấp tên website, giới thiệu, thông tin giáo viên, logo |
| 8 | Giao diện GĐ1A (`react-router`, trang chủ, `/login` – có chống gửi trùng như 1A-7, điều hướng, đăng xuất, khung `/student` `/admin`, sáng/tối); xóa trang thử | Viết, kiểm tra trên trình duyệt | Xem thử; duyệt câu chữ thông báo đăng nhập (P5) |
| 9 | Biến môi trường trong workflow, `README.md`, `index.html` tiếng Việt | Viết | Thêm 2 GitHub **Variables** công khai (không phải Secrets) |
| ⛔ 2 | Kiểm tra cuối GĐ1A | Báo cáo | ✋ Cho phép commit/push (push lên `main` = website thật thay đổi) |
| 10–12 | GĐ1B: `admin-students` đủ chức năng; trang lớp, học sinh, nhập/xuất Excel, Word, phiếu đăng nhập, tổng quan; kiểm thử | Viết, triển khai, kiểm thử | ✋ Cho phép triển khai; duyệt mẫu phiếu |
| ⛔ 3 | Kiểm tra cuối GĐ1B | Báo cáo | ✋ Cho phép commit/push |

Danh sách file cụ thể của Bước 8 (giao diện GĐ1A) giữ như bản trước:
- Thêm: `src/services/supabase.js`, `src/services/auth.js`, `src/contexts/AuthContext.jsx`, `src/routes/*`, `src/styles/*`, `src/components/layout/*`, các trang trong `src/pages/*`, `src/config/site.js`.
- Xóa: `src/App.css`, `src/index.css`, `src/assets/*`, `public/icons.svg`, `poc/`.

**Thư viện cài trong GĐ1A (3):**
- `supabase`: devDependency, chỉ dùng trên máy.
- `@supabase/supabase-js`
- `react-router`

**Tương thích GitHub Pages:**
- `404.html` cho các đường dẫn `/student`, `/admin`; `base: '/'`.
- Khóa công khai lấy từ GitHub Variables.
- CORS chỉ cho `s97physics.github.io` + `localhost`.
- Phiên lưu trong trình duyệt; không dùng link email.

### G. Rủi ro còn tồn tại

| # | Rủi ro | Mức | Cách xử lý |
|---|---|---|---|
| R1 | `generateLink` + `verifyOtp` (ở máy chủ) không tạo được phiên như dự kiến | Cao (ảnh hưởng toàn bộ đăng nhập) | Kiểm chứng ở Bước 6 **trước** mọi giao diện; không đạt thì dừng (N4) |
| R2 | Giới hạn "Token verifications" của Supabase chặn khi cả lớp đăng nhập cùng lúc. **Từ v3.2 phiếu được đổi ở máy chủ**, nên giới hạn có thể tính theo IP của Edge Function (chung cho mọi học sinh) | **Trung bình–Cao** | Đo bằng K11; giáo viên quyết định mức mới. Nếu không đạt: phương án trình duyệt tự đổi phiếu + gọi xác nhận lần hai (mục A) |
| R3 | Edge Function không đọc đúng IP thật của học sinh, khiến giới hạn tốc độ IP sai | Trung bình | Kiểm tra IP ghi trong `login_events` ở Bước 6. Nếu sai, chỉ dựa vào khóa theo tài khoản (vẫn đủ an toàn, mục 5.3 ARCHITECTURE) |
| R4 | Sau khi khóa tài khoản / cấp lại PIN, access token cũ còn hạn tối đa ~1 giờ | Thấp | Đã xử lý: mọi kiểm tra quyền gọi `has_live_session()` (chỉ đọc `auth.sessions` + `login_events`). Token cũ bị từ chối ngay (K6b, K12, K13) |
| R5 | Ai đó có phiên hợp lệ (kể cả kẻ lấy được PIN) tự đặt mật khẩu Auth rồi đăng nhập thẳng Supabase Auth, đi vòng qua PIN và **sống sót sau khi cấp lại PIN** | Đã xử lý (v3.2) | Phiên không do `student-login` cấp thì không đọc được dữ liệu (K9b) |
| R6 | Máy dùng chung ở phòng máy: học sinh quên đăng xuất | Trung bình | Nút Đăng xuất luôn hiển thị; hướng dẫn học sinh. Không thêm chức năng ngoài phạm vi |
| R7 | CLI không triển khai được Edge Function khi máy không có Docker | Thấp | Thử ở Bước 5; nếu cần thì dùng trình soạn thảo Edge Function trên Dashboard |
| R8 | Tên biến khóa quản trị Supabase cấp cho Edge Function khác dự kiến (hệ thống khóa API mới) | Thấp | Kiểm tra ở Bước 5 |
| R9 | Project miễn phí tạm dừng sau 7 ngày không dùng; Edge Function chậm ~1 giây ở lần gọi đầu | Thấp | Đã ghi trong SUPABASE_SETUP; chấp nhận |
| R10 (V3) | Đăng xuất lúc mất mạng: supabase-js xóa phiên trên trình duyệt trước, lời gọi lên máy chủ thất bại → dòng phiên còn; ai đã sao chép refresh token vẫn dùng được | Thấp–Trung bình | Bước 8 (giao diện): kiểm tra kết quả đăng xuất trên máy chủ, báo nếu thất bại. Nghi lộ token → cấp lại PIN (chặn ngay) |
| R11 (V1, V4) | Supabase không xóa dòng phiên khi hết `not_after`, quá thời hạn tối đa / không hoạt động (gói Pro), hoặc refresh token bị thu hồi do dùng lại | Thấp | `has_live_session()` kiểm tra `not_after` (NULL = không giới hạn). Các trường hợp còn lại: token đang có dùng được tới khi hết hạn (~1 giờ), không gia hạn được. Chấp nhận |
| R12 (V2) | **Chưa xác minh** chủ sở hữu thật của hàm và bảng sau khi chạy migration (CLI dùng vai trò đăng nhập tạm) | Trung bình tới khi xác minh | Truy vấn chỉ đọc ngay sau migration (ARCHITECTURE 5.8, mục "Xác minh chủ sở hữu"). Không đạt thì dừng, báo cáo |

---

## 6.2. Kế hoạch chi tiết GĐ2 (2026-12-26, **ĐÃ DUYỆT**)

**Phạm vi:** 3 khóa học, bài học (video, PDF, link, văn bản), quyền học bổ sung, ghi bài đã mở / đã học xong, thông báo. Đúng 6 bảng đã chốt: `courses`, `enrollments`, `lessons`, `lesson_resources`, `lesson_progress`, `notifications`. Không thêm bảng, không thêm Edge Function.

**Không làm trong GĐ2:** câu hỏi, luyện tập, đề kiểm tra, ô nhập công thức KaTeX (GĐ3); thời gian học, bảng theo dõi tiến độ cả lớp (GĐ4).

### A. Quyết định G1–G3 (giáo viên duyệt cả ba, 2026-12-26)

| # | Câu hỏi | Đã chốt |
|---|---|---|
| G1 | Xếp bài học theo chủ đề? Bảng `lessons` đã duyệt chưa có chỗ ghi chủ đề | Có: thêm **một cột** `topic` vào `lessons`, chọn từ danh sách chủ đề đã duyệt ở `config/site.js` |
| G2 | Khi nào tính là "đã học xong"? | Học sinh tự bấm "Đã học xong", bỏ đánh dấu được. GĐ3: bài có luyện tập thì tính theo việc nộp bài |
| G3 | Dùng luôn project Supabase hiện tại làm bản chính thức, hay tạo project sạch ở GĐ5 (quyết định 4.2)? | Dùng luôn, xóa dữ liệu thử trước khi cấp tài khoản thật. Tạo project mới thì phải chuyển bài, PDF và cấp lại mọi PIN. Thay quyết định "project production sạch ở GĐ5" ở mục 4.2 |

Mặc định, làm theo nếu giáo viên không đổi:
- Đáp án (`answer`) hiện cùng lúc với tài liệu khác của bài (v3 đã bỏ chế độ hiện sau luyện tập). Muốn đưa sau thì thêm đáp án sau.
- Công thức trong GĐ2 đặt trong PDF; ô văn bản chỉ là chữ thường. `body` nhận LaTeX từ GĐ3.
- Khách chưa đăng nhập chỉ thấy danh sách chủ đề như hiện nay, không thấy tên bài.
- PDF tối đa 20 MB mỗi file.

### B. Các bước

| Bước | Việc | Cần giáo viên |
|---|---|---|
| 13a ✅ | Mở quyền tạo file mới trong `supabase/migrations/`; file GĐ1A vẫn khóa | ✋ Bấm chạy một lệnh |
| 13b ✅ | Viết migration GĐ2 và lệnh hoàn tác chỉ xóa phần GĐ2. Thử phân quyền trên PostgreSQL giả lập ở máy (thư mục tạm, không thêm vào dự án) | |
| ⛔ 4 ✅ | Trình migration và kết quả thử | ✋ Cho phép chạy trên Supabase |
| 13c ✅ | Chạy migration. Kiểm tra trên máy chủ thật bằng tài khoản thử | ✋ Đăng nhập tài khoản học sinh thử khi cần |
| 13d ✅ | `admin-students`: thêm `enrollments`, `lesson_progress` vào `LEARNING_TABLES`; kiểm thử; triển khai, giữ bản cũ để quay lại | ✋ Cho phép triển khai (hỏi cùng ⛔ 4) |
| 14a ✅ | `/admin/courses`: chọn khối, danh sách bài theo chủ đề; thêm, sửa, xóa, đổi thứ tự, ẩn/hiện; dán link video có xem trước | |
| 14b ✅ (giáo viên chưa soạn bài thật) | Tài liệu của bài: tải PDF lên, link ngoài, văn bản; đổi thứ tự, xóa | ✋ Thử với một bài và PDF thật |
| 14c ✅ | Quyền học thêm trong trang từng học sinh; `/admin/notifications` | |
| 15a ✅ | Học sinh: danh sách bài theo khóa, trang bài học `/student/lessons/:id`, video, tài liệu, nút "Đã học xong" | |
| 15b ✅ | Trang chủ học sinh: vòng "Bài đã học" dùng số liệu thật, học tiếp bài gần nhất; thông báo ở trang chủ và trang học sinh | |
| 15c | Kiểm tra cuối GĐ2 (mục E) | ✋ Xem thử vai học sinh |
| ⛔ 5 | Báo cáo | ✋ Cho phép commit, push, đưa lên website thật |

### C. Máy chủ

| Bảng | Khách | Học sinh | Giáo viên |
|---|---|---|---|
| `courses` | Đọc khóa công khai | Đọc khóa công khai | Đọc, sửa (3 dòng tạo sẵn) |
| `enrollments` | — | Đọc của mình | Thêm, xóa |
| `lessons`, `lesson_resources` | — | Đọc bài đang hiện, thuộc khóa được học | Toàn quyền |
| `lesson_progress` | — | Đọc của mình, ghi qua hàm | Đọc |
| `notifications` | Đọc tin đã đăng | Đọc tin đã đăng | Toàn quyền |
| Kho file `lesson-files` (riêng tư) | — | Đọc PDF của bài được xem, qua link tạm 1 giờ | Toàn quyền |

- **Hàm kiểm tra quyền:** `my_course_ids()` (các khóa được học); tài liệu và PDF đọc được khi và chỉ khi đọc được bài; xây trên `is_active_student()` nên tài khoản bị khóa mất quyền ngay.
- **Hàm học sinh gọi:** `get_my_courses()` (khóa nào được học, tổng số bài, số bài đã xong), `open_lesson(lesson_id)`, `set_lesson_done(lesson_id, done)`. Hàm lấy học sinh từ phiên đăng nhập, không nhận mã học sinh từ trình duyệt.
- **Hàm giáo viên gọi:** `set_lesson_order(course_id, lesson_ids)`, đổi thứ tự trong một giao dịch.
- Đường dẫn file: `<lesson_id>/<mã ngẫu nhiên>.pdf`; máy chủ chỉ nhận PDF, tối đa 20 MB.
- `lesson_progress.student_id` và `enrollments.student_id` dùng `on delete restrict`: học sinh có dữ liệu học tập thì không xóa được, kể cả khi hai thao tác xảy ra cùng lúc.
- Link chỉ nhận `https`; video chỉ nhận YouTube và Google Drive, tự tạo địa chỉ nhúng từ mã video.

### D. Giao diện

- Bài mới mặc định **ẩn**; giáo viên bấm "Hiện cho học sinh" khi soạn xong.
- Xóa bài đã có học sinh học: cảnh báo số học sinh, khuyên ẩn bài; xóa thì mất dữ liệu đã học của bài đó. Xóa bài thì xóa cả PDF; PDF xóa lỗi thì báo, không để sót lặng lẽ.
- Khối của học sinh lấy từ lớp (`get_my_access().grade`), thay cách đoán từ mã học sinh ở `Dashboard.jsx` (sai khi em chuyển khối).
- Thông báo hiện cho cả khách: có dòng nhắc giáo viên không ghi thông tin riêng của học sinh.

### E. Kiểm tra cuối GĐ2

- Học sinh lớp 10 không đọc được bài, tài liệu, PDF của khóa 11, kể cả gọi thẳng máy chủ; được cấp quyền thêm thì đọc được; thu quyền thì mất ngay.
- Bài ẩn: học sinh không đọc được bài và không lấy được link PDF.
- Học sinh không ghi thẳng được vào bảng nào, không ghi hộ tiến độ của em khác.
- Khách không đọc được bài học; chỉ đọc khóa công khai và tin đã đăng.
- Tài khoản bị khóa không lấy được link PDF mới.
- Không xóa được học sinh đã có dữ liệu học tập.
- Mở PDF và video trên điện thoại; `lint`, `build` không lỗi; không khóa bí mật trong mã website.

### F. Rủi ro

| # | Rủi ro | Cách xử lý |
|---|---|---|
| R13 | Website thật và máy đang làm dùng chung cơ sở dữ liệu | Migration chỉ thêm mới, không sửa bảng GĐ1; có lệnh hoàn tác |
| R14 | Video YouTube "Không công khai" vẫn xem được nếu có link; video Drive phải bật chia sẻ bằng link | Không khắc phục được bằng website. Giáo viên biết trước khi đăng |
| R15 | Link PDF tạm vẫn mở được tới khi hết 1 giờ, kể cả khi vừa khóa học sinh; học sinh tải về vẫn gửi được cho người khác | Chấp nhận |
| R16 | Gói miễn phí: kho 1 GB, tải ra 5 GB/tháng (thêm 5 GB qua bộ nhớ đệm), 50 MB/file, tạm dừng sau 1 tuần không dùng | Video không tải lên kho; nén PDF; theo dõi mức dùng |
| R17 | Sau khi mở một bài, học sinh thử/demo không xóa được bằng nút Xóa | Đúng quy tắc 5.5.1. Muốn xóa: xóa bài thử trước (tiến độ mất theo), rồi xóa học sinh |

---

## 7. Lộ trình các giai đoạn sau (tóm tắt)

| GĐ | Nội dung chính |
|---|---|
| 2 | 3 khóa học<br>Cấp quyền học bổ sung (`enrollments`) trong trang học sinh<br>Bài học: tạo, sửa, xóa, sắp xếp, ẩn/hiện<br>Link video nhúng; PDF + văn bản (lý thuyết, bài tập, đáp án)<br>Học sinh xem bài của khóa được học; ghi bài đã mở / hoàn thành<br>Thông báo đơn giản |
| 3 | Cài `katex`<br>Ngân hàng câu hỏi 3 dạng (ô LaTeX có xem trước; upload hình đề bài và lời giải)<br>Bài luyện tập cuối bài và đề kiểm tra<br>Giao diện làm bài; chấm điểm; xem đáp án theo quy tắc X5<br>Ô "Cần nhắc nhở" cho giáo viên<br>Kiểm thử tự động cho hàm đọc số và hàm chấm |
| 4 | Heartbeat và thời gian học<br>Dashboard: bài đã học, thời gian học, luyện tập đã/chưa hoàn thành, điểm, số lần làm, lịch sử<br>Bộ lọc; xuất Excel |
| 5 | Rà soát bảo mật<br>Kiểm thử điện thoại, phòng máy, tải<br>Tối ưu<br>Xóa dữ liệu thử (G3)<br>Hướng dẫn sử dụng |

---

## 8. Việc tiếp theo

1. ✅ **Bước 7:** giáo viên duyệt câu giới thiệu, chủ đề, logo chữ S97; **không** đăng thông tin giáo viên (2026-12-26).
2. **Nền tối** (1A-5): không làm, theo hồ sơ bàn giao.
3. **GĐ1B:** kế hoạch chi tiết ở mục 6, đã duyệt. Trang Lớp và Tổng quan xong trên máy; `admin-students` viết xong trên máy, đã triển khai và thử thật 22/22 mục đạt; trang Học sinh xong trên máy; mẫu phiếu đã duyệt; nhập Excel/Word, xuất Excel/PDF xong trên máy. Đã thử nhập thật 2 em giả, đạt. Giáo viên xác nhận bản in danh sách và nút tải file mẫu đều ổn. ⛔ Điểm dừng 3 đã qua: GĐ1B đã lên website thật, giáo viên đã đăng nhập được ở đó.
4. **Bước 9:** ✅ `README.md`, `deploy.yml` xong trên máy; 2 GitHub Variables đã tạo (2026-12-26).
5. **Trước ⛔ Điểm dừng 2:** ✅ giáo viên cho phép, đã đưa lên `main` (2026-12-26). Còn mở: xóa `dev-test/`; bỏ `http://localhost:5173` khỏi `ALLOWED_ORIGIN`; quyết định giữ hay xóa dữ liệu thử, demo.
6. **Ghi nhận còn mở (mức thấp, chấp nhận):** lỗi "One-time token not found" khi cùng một tài khoản đăng nhập chồng lượt; `has_live_session()` báo lỗi thay vì trả false khi `session_id` không phải uuid (vẫn từ chối).

---

## 9. Nhật ký

| Ngày | Nội dung |
|---|---|
| 2026-12-14 | Cài môi trường, tạo dự án Vite + React, Git, workflow GitHub Pages, commit/push đầu tiên |
| 2026-12-16 | GĐ0 v1: khảo sát, ARCHITECTURE.md, SUPABASE_SETUP.md, PROJECT_STATUS.md |
| 2026-12-16 | GĐ0 v2: 3 dạng câu hỏi, `admin`/`student`, quản lý lớp (21 bảng) |
| 2026-12-16 | GĐ0 v3: đơn giản hóa theo phạm vi (18 bảng); Đúng/Sai cố định 4 ý; trả lời ngắn chỉ số thường; đăng nhập qua `student-login` |
| 2026-12-16 | GĐ0 v3.1: chốt X1–X7; `enrollments` cho ngoại lệ (19 bảng); không khóa IP; đáp án đề kiểm tra sau khi đóng đề; hình lời giải riêng tư; nhắc giáo viên; GĐ1 chia 1A/1B |
| 2026-12-16 | Rà soát lần cuối: ghi rõ 6 nguyên tắc bắt buộc N1–N6 (PROJECT_STATUS 4.4) |
| 2026-12-17 | Hoàn thành thiết lập Supabase Phần A (project, `.env.local`, tắt đăng ký, Site/Redirect URL, Rate Limits, tài khoản giáo viên); lập kế hoạch GĐ1A chi tiết (mục 6.1) |
| 2026-12-17 | Cập nhật kế hoạch GĐ1A theo 5 điểm của giáo viên: giải thích cơ chế đăng nhập mã + PIN; 4 lớp kiểm tra `admin-students`; bảo mật PIN và cấp lại PIN; 5 bảng GĐ1A chỉ là tối thiểu; kiểm thử K11 đăng nhập đồng thời, giữ nguyên Rate Limits; 9 rủi ro còn tồn tại |
| 2026-12-17 | Bước 1 xong: cài Supabase CLI 3.6.0, `supabase init`, giáo viên login + link (project khớp `.env.local`). Viết và rà soát migration GĐ1A (chưa chạy): bổ sung profiles cho tài khoản có sẵn, tính lại số lần sai sau khi cấp PIN mới, bỏ 3 index và quyền đọc/sửa trực tiếp không cần thiết |
| 2026-12-17 | Migration (chưa chạy): thêm `has_live_session()` vào mọi kiểm tra quyền để JWT cũ bị chặn ngay khi phiên bị xóa; thêm `revoke_student_sessions()` (chỉ máy chủ); đăng xuất dùng `signOut({scope:'local'})`; thêm kiểm thử K6b. Chưa đổi Email OTP Expiration |
| 2026-12-17 | Migration (chưa chạy): `set_student_pin` đổi PIN + thu hồi phiên của đúng học sinh trong một giao dịch, từ chối tài khoản không phải học sinh; thêm kiểm thử K12a–e |
| 2026-12-17 | v3.2 (chờ duyệt, chưa chạy): bỏ mọi thao tác ghi vào `auth.sessions`; phiên học sinh chỉ hợp lệ khi do `student-login` cấp sau `pin_updated_at` (cột mới `login_events.session_id`); `confirm_student_session` kiểm tra lại PIN dưới khóa dòng sau khi tạo phiên; đổi phiếu ở máy chủ; thêm K9b, K13a–d |
| 2026-12-17 | Rà soát cuối (chỉ đọc) → sửa P1 + P2, chỉ sửa 3 file, **chưa chạy migration**: `has_live_session()` kiểm tra thêm `students.status = 'active'` (học sinh bị tạm ngưng không đọc được gì bằng token cũ); đồng bộ ARCHITECTURE.md và PROJECT_STATUS.md với migration (quyền đọc của học sinh, chỉ mục, cách `admin-students` kiểm tra quyền, trạng thái dự án); ghi nhận điểm chờ quyết định "còn X lần thử" |
| 2026-12-17 | Sửa lỗi phân loại vai trò trong `has_live_session()` (chỉ sửa hàm này, **chưa chạy migration**): phân loại theo `profiles.role`; `admin` cần hồ sơ + phiên còn hiệu lực; `student` cần hồ sơ `students` active + `student_credentials` + `login_events` đúng phiên, sau `pin_updated_at`; còn lại từ chối. Thêm kiểm thử KV1–KV5 |
| 2026-12-17 | V1–V4 (chỉ sửa file, **chưa chạy migration**): `has_live_session()` thêm điều kiện `not_after` (NULL = không giới hạn; theo mã nguồn Supabase Auth). Tài liệu: mô tả đúng hành vi đăng xuất (supabase-js xóa trên trình duyệt trước; máy chủ xóa hẳn dòng phiên), ghi giới hạn đã biết (đăng xuất mất mạng, thời hạn phiên gói Pro, refresh token bị thu hồi), cách xác minh chủ sở hữu hàm/bảng sau migration (chưa xác minh). Thêm R10–R12 |
| 2026-12-17 | Sửa tài liệu A1–A5 (chỉ ARCHITECTURE.md, PROJECT_STATUS.md; **chưa chạy migration**): KV5 bỏ gợi ý mô phỏng ghi vào `auth.sessions`; thêm truy vấn chỉ đọc kiểm tra quyền đọc `auth.sessions` và cột `not_after`; sắp lại mục 5.7 và bảng rủi ro. Đồng bộ 3 dạng câu hỏi theo yêu cầu mới: Đúng/Sai số phát biểu linh hoạt, chấm từng phát biểu; trả lời ngắn nhận ký hiệu khoa học; không tự luận. Thay N1, N3, X4. Chờ quyết định Q1–Q3 |
| 2026-12-17 | **Chốt chính thức quy định câu hỏi** (chỉ tài liệu; chưa có mã, chưa chạy migration): thay toàn bộ đề xuất Q1–Q3. Đúng/Sai cố định 4 phát biểu a–d, chấm theo cách tính chính thức của Bộ GD&ĐT; trả lời ngắn: đáp án chuẩn tối đa 4 ký tự, không ký hiệu khoa học, so sánh `numeric` chính xác ở server. Thêm cột `question_keys.correct_raw` (không thêm bảng). Chờ xác nhận C1–C3 |
| 2026-12-17 | Giáo viên xác nhận C1–C3 (chỉ tài liệu; chưa có mã, chưa chạy migration): C1 bảng điểm Đúng/Sai theo Cục Quản lý chất lượng – Bộ GD&ĐT; C2 điểm = P × tỷ lệ cố định 0 / 0,1 / 0,25 / 0,5 / 1, P lưu ở `assessment_questions.points` (không thêm bảng/cột); C3 đáp án chuẩn ≤ 4 ký tự, câu trả lời học sinh ≤ 12 ký tự, máy chủ kiểm tra lại và so sánh `numeric`. Tạo CLAUDE_REPORT.md |
| 2026-12-17 | Làm rõ thiết kế chấm điểm (chỉ tài liệu; không đổi C1–C3, không thêm bảng/cột): quy trình kiểm tra mẫu → chuẩn hóa `,`→`.` → `numeric` → so sánh; `correct_value`, `answer_value` là cột sinh tự động cùng một biểu thức; mọi cột điểm/đáp số dùng `numeric` không giới hạn độ chính xác, không dùng số thực; trả lời trống = `NULL`, `CHECK` cho qua `NULL`, hàm chấm xét trống trước; `points` (điểm tối đa P) và `awarded_points` (điểm đạt, 0…points) là hai cột riêng |
| 2026-12-17 | GĐ0 hoàn thành. Kế hoạch GĐ1A/GĐ1B được duyệt. Bước 0 (chỉ tài liệu, không commit, không chạm Supabase): ghi P5 (không báo số lần còn lại, chỉ thông báo chung), quy tắc xóa học sinh (ưu tiên khóa; xóa vĩnh viễn chỉ khi chưa có dữ liệu học tập; khóa ngoại GĐ2–4 dùng `ON DELETE RESTRICT`), phân biệt biến công khai / bí mật; đối chiếu K1–K13, KV1–KV5 với migration (thêm `next_student_code` vào K12d, thứ tự KV3 → cấp quyền → KV1); cập nhật mục 6.1-F theo kế hoạch đã duyệt |
| 2026-12-17 | Commit `61e83b7` (chỉ `docs/ARCHITECTURE.md`, `PROJECT_STATUS.md`; chưa push). GĐ1A Bước 1: chạy migration `20261217010000_gd1a_auth.sql` lên project dev VatLyTrucTuyen (`db push --remote`). Trước khi chạy: xác nhận project, chưa có migration nào, schema `public` chưa có bảng, cột `auth.sessions.not_after` có (`timestamptz`, cho phép trống), dry-run chỉ có 1 migration. Sau khi chạy: 5 bảng bật RLS, 10 hàm, 4 chính sách, trigger tạo hồ sơ; tài khoản giáo viên có hồ sơ vai trò `student` (chưa cấp admin); các bảng khác trống |
| 2026-12-17 | GĐ1A Bước 2 (chỉ đọc): hàm và 5 bảng cùng chủ sở hữu `postgres` (bỏ qua RLS, đọc được `auth.sessions`, không phải superuser); 9 hàm SECURITY DEFINER đều `search_path=""`; không bật FORCE RLS; quyền EXECUTE và quyền bảng đúng thiết kế. Advisors: 7 WARN (6 là hàm kiểm tra quyền cố ý cho `authenticated` gọi + hàm `rls_auto_enable` của Supabase; 1 là bảo vệ mật khẩu bị lộ của Auth), 5 INFO. Lưu ý cho migration GĐ2+: quyền mặc định cho bảng mới cấp TRUNCATE/REFERENCES/TRIGGER/MAINTAIN cho `anon`, `authenticated` → mỗi bảng mới phải `revoke all` như GĐ1A |
| 2026-12-17 | GĐ1A Bước 3: cài `@supabase/supabase-js` 2.120.1 (0 lỗ hổng); tạo trang thử `dev-test/` (mở tại `/dev-test/` khi `npm run dev`; Git bỏ qua qua `.git/info/exclude`; bản build website không chứa trang này, kết quả build giữ nguyên). Trang chỉ dùng 2 biến công khai, không hiện URL/khóa/token, che bớt email. Nút "Chạy KV3" chỉ đọc. Chưa đăng nhập, KV3 chưa chạy |
| 2026-12-17 | GĐ1A Bước 3 – **KV3 ĐẠT** (giáo viên tự đăng nhập trên trang thử, trước khi cấp quyền admin; Claude đọc kết quả trên trang). Phiên: vai trò `authenticated`, token có `session_id`. KV3: `has_live_session()` = false, `get_my_access()` 0 dòng, đọc `profiles` 0 dòng. Bổ sung: `is_admin()`, `is_active_student()` = false; đọc `students`, `classes`, `login_events` 0 dòng; đọc `student_credentials` bị từ chối (42501). Giữ nguyên phiên cho KV1, chưa đăng xuất |
| 2026-12-17 | GĐ1A Bước 4 – giáo viên tự chạy lệnh cấp quyền admin trong SQL Editor (hồ sơ sửa lúc 10:19). **KV1 ĐẠT** trên cùng phiên `d8a053d4…` (tạo 09:39, trước khi cấp quyền; không đăng nhập lại): `has_live_session()` = true, `is_admin()` = true, `get_my_access()` 1 dòng role `admin`. Bổ sung: `is_active_student()` = false; đọc `profiles` thấy hồ sơ của mình (admin); đọc `students`, `classes`, `login_events` được (0 dòng); `student_credentials` vẫn bị từ chối (42501). Đối chiếu chỉ đọc: 1 user, 1 phiên, 1 hồ sơ (admin); các bảng khác trống |
| 2026-12-17 | GĐ1A Bước 5 (chỉ tại máy, chưa triển khai, chưa tạo dữ liệu): viết `supabase/functions/student-login`, `admin-students` (chỉ `create`), `_shared/` (CORS theo `ALLOWED_ORIGIN`, khóa do Supabase tự cấp, PIN/mật khẩu ngẫu nhiên an toàn). Cấu hình `verify_jwt`: `student-login` tắt (học sinh chưa đăng nhập), `admin-students` bật. Không sửa migration, không thêm bảng. Kiểm tra: `deno check`, `deno lint`, 6 kiểm thử đơn vị đạt; `npm run lint` đạt; build website không đổi; không có khóa thật trong mã. Deno 2.9.9 chỉ cài trong thư mục tạm để kiểm tra |
| 2026-12-17 | GĐ1A Bước 5 – sửa cách lấy IP trong `_shared/http.ts` (giáo viên duyệt; chỉ tại máy, chưa triển khai): chỉ đọc `cf-connecting-ip` có kiểm tra định dạng IPv4/IPv6; bỏ hoàn toàn `X-Forwarded-For` (người gọi tự chèn được); thiếu/sai → `'unknown'` (trước đây `null` làm `verify_student_pin` bỏ qua giới hạn IP). Khóa 5 lần sai theo tài khoản không đổi (migration không sửa). Kiểm tra: `deno check`, `deno lint`, 6/6 kiểm thử, `npm run lint` đạt. Cần kiểm chứng header `cf-connecting-ip` sau khi triển khai (Bước 6) |
| 2026-12-17 | GĐ1A Bước 5 – triển khai 2 Edge Function lên VatLyTrucTuyen (`functions deploy --use-api`, phiên bản 1, ACTIVE). `verify_jwt`: `student-login` = false, `admin-students` = true (khớp `config.jsonc`). Không tải file kiểm thử. Không đổi migration, bảng, quyền; không tạo dữ liệu. Kiểm tra không ghi dữ liệu khi **chưa** có `ALLOWED_ORIGIN`: mọi yêu cầu tới `student-login` → 403 (an toàn mặc định); `admin-students` không JWT / JWT giả → 401 tại cổng. Trang thử thêm nút "Kiểm tra admin-students" (gửi thao tác không tồn tại, không tạo dữ liệu) |
| 2026-12-18 | GĐ1A Bước 5 – kiểm tra sau khi giáo viên thêm secret `ALLOWED_ORIGIN` (không ghi dữ liệu), **9/9 đạt**: `student-login` OPTIONS từ `localhost:5173` và `s97physics.github.io` → 204 kèm đúng `Access-Control-Allow-Origin`; POST từ nguồn lạ → 403, không có ACAO; thân không phải JSON / thiếu PIN / mã quá 20 ký tự → 400 thông báo chung P5; GET → 405; `admin-students` OPTIONS → 204. `admin-students` từ trang thử bằng phiên admin `d8a053d4…`, thao tác không tồn tại → 400 "Thao tác không được hỗ trợ." (cổng chấp nhận JWT thật, `is_admin()` đúng). Đối chiếu chỉ đọc: vẫn 1 user, 1 phiên (đúng phiên cũ), hồ sơ admin; `classes`, `students`, `student_credentials`, `login_events` đều 0 dòng. Ghi chú: phản hồi 405 dùng câu thông báo chung của đăng nhập (vô hại) |
| 2026-12-18 | **GĐ1A Bước 6 – kết quả kiểm thử** (project dev VatLyTrucTuyen; giáo viên cho phép ghi dữ liệu thử). Dữ liệu thử: lớp `Thử 10A` (khối 10); học sinh `HS10001` (Học sinh thử A), `HS10002` (Học sinh thử B), tạo qua `admin-students` bằng phiên admin. PIN không ghi ở đâu trong repo/báo cáo. **Đạt:** K1 (đủ user Auth + `profiles` + `students` + `student_credentials`, bcrypt `$2a$`, phản hồi chỉ `pin`+`student`, không có email); K2, KV2, K4 (đọc `profiles` 1 dòng của mình, `students`/`classes`/`login_events` 0 dòng); K3 (tải lại trang, phiên còn); K5 (token mới, cùng phiên); K6 (đăng xuất: không còn phiên, refresh cũ bị từ chối, dòng `auth.sessions` đã xóa); K6b, KV5 học sinh (token cũ không đọc được gì; B đăng nhập bình thường); K7; K8 (sai 5 lần → khóa; PIN đúng cũng bị từ chối; 6 phản hồi đều 401 chỉ có câu chung P5; A vẫn đăng nhập; phiên cũ của B không bị xóa); K9 (`invalid_credentials`); K9b (tự đặt mật khẩu Auth được, đăng nhập Auth được nhưng không đọc được dữ liệu nào); K10 (email nội bộ, đã xác nhận, không gửi xác nhận/mời); K12a, KV4 (access cũ và token mới từ refresh cũ – cùng phiên – đều bị từ chối; PIN cũ 401; B, giáo viên bình thường); K12b (lỗi "PIN phải gồm đúng 8 chữ số", hash không đổi, PIN cũ vẫn đúng, phiên A vẫn đọc được); K12c (lỗi "Không phải tài khoản học sinh" với id giáo viên và id ngẫu nhiên); K12d (học sinh và người chưa đăng nhập gọi 4 hàm → 42501); K12e (token cũ của A không đọc được gì; PIN đúng → 401 câu chung; B, giáo viên bình thường; mở lại = active + PIN mới → đăng nhập được); K13a (mô phỏng SQL: `confirm_student_session` với pin_version cũ → false, không ghi `login_events`); K13b (token bị từ chối ngay sau khi cấp PIN mới); K13c (Tx1 cấp PIN + giữ khóa 6 giây; đăng nhập bằng PIN cũ chạy song song phải đợi, rồi bị từ chối – vì nếu không đợi thì PIN cũ còn đúng); K13d (PIN mới trên 2 máy, cả hai hợp lệ); KV5 admin (mô phỏng trong giao dịch rollback: phiên không tồn tại / không có `session_id` → bị từ chối; đối chứng phiên thật → đọc được). `not_after`: suy luận SQL (điều kiện `not_after is null or now() <= not_after` trong `has_live_session`; 2 phiên hiện có đều `not_after` trống). **cf-connecting-ip:** IP ghi trong `login_events` là IP thật của máy giáo viên (trùng IP phiên trình duyệt giáo viên); gửi `X-Forwarded-For`/`X-Real-IP` giả → bị bỏ qua, vẫn ghi IP thật; gửi `CF-Connecting-IP` giả → Cloudflare chặn ngay (403, mã 1000), không tới hàm; không có dòng `unknown`. Ghi chú: trong lúc thử, máy này xuất hiện với 3 IPv4 công khai khác nhau (do mạng). **K11 (cùng một máy):** K11a 40 lượt/60 s → 34 thành công, 6 lỗi "Hệ thống đang bận" (5 do Supabase Auth trả 429 `over_request_rate_limit` ở bước đổi phiếu, bắt đầu sau ~30 lượt; 1 do "One-time token not found"); K11d: đăng nhập lại được sau ~1 phút; K11b (1 phút sau K11a) 80 lượt/121 s → 24 thành công, 56 lỗi 429 Auth (lỗi đầu tiên ở giây 23); K11c (sau 5 phút nghỉ) 40 đúng + 10 sai xen kẽ → 35 thành công, 5 lỗi ở bước đổi phiếu (1×429, 1× token not found, 3 không thấy trong log Auth), 10 lượt sai → 401 câu chung, B bị khóa, A **không** bị ảnh hưởng bởi khóa của B. Tầng chặn: **giới hạn "Token verifications" của Supabase Auth** (ước tính ~30 lượt bùng phát, sau đó ~6 lượt/phút); giới hạn IP 120/phút của `student-login` không bị chạm; không gặp giới hạn gọi Edge Function. Phát hiện thêm (mức thấp, chưa sửa vì phải sửa migration): `has_live_session()` báo lỗi 22P02 thay vì trả false khi `session_id` trong JWT không phải uuid – vẫn từ chối truy cập, và JWT thật do Supabase ký luôn có uuid. Không sửa mã sản phẩm trong Bước 6 (chỉ sửa trang thử local). Trạng thái cuối: 3 user (1 giáo viên + 2 học sinh thử), 1 lớp, 119 dòng `login_events`; phiên admin `d8a053d4…` giữ nguyên, KV1 đạt sau kiểm thử; HS10002 đang khóa tạm 15 phút do K11c |
| 2026-12-18 | **GĐ1A – K11 đo lại** sau khi giáo viên nâng Supabase Auth → Rate Limits → Token verifications lên **150 lượt/5 phút**. Cùng kịch bản, cùng script, cùng 2 học sinh thử, cùng máy; không tạo dữ liệu mới, không đổi PIN, không sửa mã/cấu hình. Trước khi đo: mã Edge Function trên Supabase (phiên bản 2, có lẽ do thêm secret) tải về so khớp từng file với mã đã duyệt → **giống hệt**. Kết quả (trước → sau): K11a 40 lượt/60 s: 34 → **38** thành công; lỗi 6 (5×429 giới hạn Auth + 1× token not found) → **2** (đều 403 "One-time token not found", 0×429). K11b 80 lượt/121 s (2 phút sau K11a): 24 → **80** thành công; 56×429 → **0** lỗi. K11c 40 đúng + 10 sai (sau 5 phút nghỉ): 35 → **37** thành công; lỗi 5 → **3** (đều "One-time token not found", 0×429); 10 lượt sai → 401 câu chung, chỉ B bị khóa, A không bị ảnh hưởng. K11d: lần này **không chạm giới hạn** nên không có thời gian hồi phục để đo (lần trước ~1 phút). Độ trễ trung vị ~1,4 s. Giới hạn IP 120/phút của `student-login` không bị chạm; không có dòng IP `unknown`. **Nguyên nhân 5 lỗi còn lại:** cả 5 là Auth trả 403 `otp_expired` "One-time token not found" ở bước đổi phiếu. Mỗi tài khoản chỉ có một phiếu tại một thời điểm; khi **cùng một học sinh** có hai lượt đăng nhập chồng nhau, phiếu sau thay phiếu trước → lượt trước thất bại. Khớp số liệu: K11a lỗi ở 2 lượt đầu (khởi động nguội, lượt kéo dài ~4,8 s nên chồng lên lượt kế tiếp của cùng tài khoản 3 s sau); K11c dùng một tài khoản A cho 40 lượt cách nhau 1,2 s (chồng nhau); K11b (cách 3 s mỗi tài khoản, hàm đã "nóng") không lỗi nào. Với lớp thật mỗi học sinh một tài khoản thì chỉ xảy ra khi một em bấm đăng nhập hai lần liền hoặc đăng nhập hai máy cùng lúc. Đề xuất (chưa làm, cần duyệt): giao diện Bước 8 khóa nút "Đăng nhập" khi đang chờ; có thể thêm `student-login` tự thử lại bước đổi phiếu 1 lần. Trạng thái sau đo: 2 phiên trong `auth.sessions` (mọi phiên thử đã đăng xuất), 279 dòng `login_events`, HS10002 khóa tạm 15 phút do K11c. **Phiên admin:** dòng phiên `d8a053d4…` vẫn còn trên máy chủ, refresh token chưa bị thu hồi, lần gia hạn cuối 03:22 UTC; nhưng trình duyệt thử **không còn giữ phiên** (trang thử hiện ô đăng nhập, khung trình duyệt đã bị chuyển về trang gốc) – kiểm thử K11 không dùng tới phiên admin; giáo viên cần đăng nhập lại trên trang thử khi cần |
| 2026-12-18 | **⛔ Điểm dừng 1 đã giải quyết.** Giáo viên quyết định: (1) **không** thêm cơ chế tự thử lại bước đổi phiếu trong `student-login`; (2) giữ nguyên mã hai Edge Function đã kiểm tra; (3) K11 **đạt** sau khi nâng Token verifications lên 150 lượt/5 phút; (4) 5 lỗi "One-time token not found" là do cùng tài khoản đăng nhập chồng lượt – chấp nhận ở giai đoạn này; (5) Bước 8: `/login` khóa nút "Đăng nhập" ngay khi bấm, hiện trạng thái đang xử lý, chỉ mở lại khi xong hoặc thất bại, không cho gửi nhiều yêu cầu liên tiếp (ghi vào 1A-7). Chuyển sang Bước 7: đề xuất nội dung trang chủ |
| 2026-12-25 | **Issue #2 – khung giao diện frontend.** Cài `react-router` (đã có trong kiến trúc). Trang công khai: `/`, `/courses/:grade`, `/lectures/:grade`, `/review/:grade` (3 nhóm sau là **đường dẫn mới theo Issue #2**, chưa có trong ARCHITECTURE 3.1), `/login`, `/forbidden`, trang 404. Khu có kiểm tra vai trò: `/student`, `/student/courses/:grade`, `/admin` và 7 mục quản trị (chỉ là khung, "Sẽ có ở giai đoạn sau"). Đăng nhập nối sẵn với `student-login` và Supabase Auth; khóa nút khi đang gửi (1A-7); báo khi đăng xuất chưa được máy chủ xác nhận (R10). Build tạo `404.html`. Chỉ có nền sáng, tông navy/blue theo Issue #2; nền tối và tông tím/vàng cam trong 1A-5 **chưa làm**. **Kiểm tra:** lint 0 lỗi (1 cảnh báo ở trang thử `dev-test/`), build đạt, dựng HTML các trang và chạy mã đăng nhập với máy chủ giả trong Node đều đạt. **Chưa kiểm tra:** hiển thị trên trình duyệt/điện thoại, thao tác bấm, đăng nhập với Supabase thật (sandbox chặn mở cổng mạng và đọc `.env*`). `git status` không chạy được vì quy tắc quyền chặn `.git/`. File mẫu Vite cũ (`src/App.css`, `src/index.css`, `src/assets/*`, `public/icons.svg`, `public/favicon.svg`) không còn dùng, chưa xóa. Không sửa backend; không commit, push, deploy |
| 2026-12-25 | **Issue #2 – kiểm tra trên trình duyệt** (giáo viên cho phép chạy `npm run dev`). Cỡ máy tính 1280 px và điện thoại 375–390 px: hiển thị đúng, không tràn ngang, không có lỗi console. Thử đăng nhập bằng **phản hồi giả trong trang** (không gửi gì tới Supabase thật): PIN sai độ dài → không gửi; gửi 4 lần liền → đúng 1 yêu cầu, nút khóa và hiện "Đang đăng nhập…"; 401 và 429 → câu chung, nút mở lại; học sinh → `/student`; học sinh gõ `/admin` → `/forbidden`; giáo viên → `/admin`; chưa đăng nhập gõ `/admin` → `/login`; đăng xuất xóa phiên trên máy; máy chủ lỗi khi đăng xuất → có cảnh báo. Đã sửa 3 lỗi trình bày trên điện thoại (ngắt dòng tiêu đề, nhãn "Sắp có", nút Đăng xuất). **Còn lại:** đăng nhập thật với Supabase do giáo viên tự thử |
| 2026-12-25 | **Giao diện – 7 chỉnh sửa đã duyệt** (rà theo hướng dẫn `frontend-design`): hình vật ném xiên ở khối mở đầu; bỏ nút "Xem bài giảng" tới khi có bài thật; thẻ khối lớp có số lớn, mỗi chủ đề một dòng; menu điện thoại còn một hàng (375 px; ở 320 px vẫn xuống hàng); nút Hiện/Ẩn PIN (mặc định che); ẩn nút Đăng nhập ở đầu trang khi đang ở `/login`; rút gọn ghi chú đăng nhập. Kiểm tra 1280/375 px đạt, không lỗi console; lint 0 lỗi, build đạt. Không cài gói, không sửa backend, chưa commit |
| 2026-12-25 | **Đọc hồ sơ bàn giao S97 Bridge, chẩn đoán (chỉ đọc, chưa sửa Bridge).** Theo hồ sơ: website **không làm nền tối** (thay ý "sáng/tối" ở 1A-5). Lỗi Bridge: (1) LaunchAgent không tìm thấy lệnh `claude` vì `PATH` thiếu `~/.local/bin` (`report-2.txt`: "claude: command not found"); (2) `--permission-mode dontAsk` nhưng chưa cấp trước quyền đọc `current-task.txt` và quyền sửa file; (3) khi lỗi, worker không ghi báo cáo lên Issue và để nhãn kẹt ở `claude-running`. Phương án sửa chờ giáo viên duyệt. Phần giao diện của Issue #2 đã làm trong phiên này, không qua Bridge: **không cho Bridge chạy lại Issue #2** |
| 2026-12-25 | **S97 Bridge đã chạy tự động từ đầu đến cuối** (giáo viên duyệt sửa). Sửa `~/S97-Physics-Bridge/worker-execute.sh` (bản cũ: `worker-execute.sh.bak-20261225`): gọi `claude` bằng đường dẫn đầy đủ; đưa nội dung Issue thẳng vào lệnh; cấp trước quyền đọc/sửa trong dự án, chặn `.env*`, `.git/`, `supabase/`, và chặn sửa `.claude/`, `.github/`, `node_modules/`, `package*.json`, `vite.config.js`; luôn báo kết quả lên Issue, lỗi thì gắn nhãn mới `claude-failed`; che token và dãy 8 chữ số trong báo cáo. Kiểm tra: 6 tình huống giả đạt; Issue thử #3 qua LaunchAgent: lần 1 `claude-failed` (macOS không cho script nền đọc thư mục Documents), đã sửa, lần 2 `claude-done`. **Còn lại:** worker chưa tự chạy được lint/build vì giới hạn đó, báo cáo ghi rõ "CHƯA CHẠY". File thử `docs/BRIDGE_TEST.md` còn giữ |
| 2026-12-25 | **S97 Bridge tự chạy lint và build** (giáo viên cho phép đúng hai lệnh `npm run lint`, `npm run build`). Mọi lệnh khác bị hook từ chối. Bridge chỉ gắn `claude-done` khi cả hai lệnh đạt **sau lần sửa file cuối cùng**; nếu không thì `claude-failed`. Issue thử #3 lần 3 qua LaunchAgent: `claude-done`, lint và build đạt. Thay ghi chú "worker chưa tự chạy được lint/build" ở dòng trên |
| 2026-12-25 | Dọn thử nghiệm Bridge (giáo viên cho phép): xóa `docs/BRIDGE_TEST.md`, đóng Issue #3 |
| 2026-12-25 | Đăng báo cáo giao diện lên Issue #2, nhãn `claude-done` (giáo viên cho phép). Issue vẫn mở, chờ đăng nhập thật và duyệt nội dung |
| 2026-12-25 | Áp phong cách ảnh tham khảo của giáo viên cho khu học sinh và khu quản trị: thanh bên có biểu tượng (`Icon.jsx`), khối xanh với 3 vòng tiến độ (`Ring.jsx`), thẻ khóa học làm nổi khối của học sinh, khung đề kiểm tra và bài luyện tập. Số liệu học tập **chưa có**, hiện "Chưa có" chờ GĐ2–4. Không dùng hình 3D và thương hiệu trong ảnh. Không thêm gói, không đổi backend. Lint 0 lỗi, build đạt; xem ở 1280 px và 375 px bằng phản hồi đăng nhập giả |
| 2026-12-25 | Giáo viên đẩy giao diện lên nhánh `giao-dien-s97` (commit `66d36f4`, kèm `61e83b7`). Đã đối chiếu 56/56 file trên GitHub giống bản trên máy, không có `.env`, `supabase/` hay khóa bí mật. `main` và website không đổi |
| 2026-12-26 | Giao diện phong cách trẻ trung (giáo viên yêu cầu): bảng màu tươi, mỗi khối một màu và hình riêng (10 vàng – ném xiên, 11 xanh ngọc – sóng, 12 cam – nguyên tử), nút nổi khối. Trang chủ có trò ném bóng rổ tính theo công thức ném xiên (`src/pages/Home/HoopGame.jsx`, chỉ chạy trong trình duyệt, không lưu điểm). Chưa thêm phông chữ ngoài: chữ bo tròn chỉ có trên máy Apple. Không thêm gói, không đổi backend. Chưa đẩy lên GitHub |
| 2026-12-26 | Cài phông Baloo 2 (`@fontsource-variable/baloo-2`, giấy phép OFL, giáo viên cho phép): phông nằm trong website, không gọi máy chủ ngoài; học sinh tải thêm khoảng 41 KB (phần Latin và tiếng Việt). Thay phông bo tròn chỉ có trên máy Apple. Cỡ chữ gốc tăng lên 18 px. Đủ mọi chữ có dấu tiếng Việt |
| 2026-12-26 | Trang tạo tài khoản học sinh demo `/dev-test/demo.html` (giáo viên yêu cầu; chỉ chạy trên máy, Git bỏ qua, không có trong bản build). Giáo viên tự đăng nhập rồi bấm tạo; dùng `admin-students` có sẵn, lớp `Demo 10/11/12`; PIN chỉ hiện một lần. Mới thử bằng dữ liệu giả, **chưa tạo tài khoản thật**. Không tạo thêm tài khoản quản trị. PIN của `HS10001`, `HS10002` không còn bản lưu (thư mục tạm đã bị dọn), cần cấp lại ở GĐ1B |
| 2026-12-26 | **Đăng nhập thật trên giao diện mới: ĐẠT** (project dev). Giáo viên đặt lại mật khẩu, đăng nhập và tự tạo 3 học sinh demo qua `/dev-test/demo.html`: `HS10003` (Demo 10), `HS11001` (Demo 11), `HS12001` (Demo 12); PIN do giáo viên giữ. Phiên `HS10003` kiểm tra chỉ đọc: `get_my_access()` = `student`, đúng tên và lớp; đọc `profiles` chỉ 1 dòng của mình, `classes` và `students` 0 dòng |
| 2026-12-26 | **Bước 9 (phần Claude):** viết lại `README.md`; `deploy.yml` nhận 2 GitHub Variables công khai và **dừng build** nếu thiếu biến hoặc khóa không phải `sb_publishable_…` (thử 6 trường hợp, đúng cả 6). **Kiểm tra cuối GĐ1A với máy chủ thật, phiên học sinh demo:** vào `/admin` → `/forbidden`; `students`, `classes`, `login_events` 0 dòng; `student_credentials` bị từ chối; sửa `profiles.role` bị từ chối (42501); gọi `admin-students` → 403; `profiles` chỉ 1 dòng của mình. Auth: đăng ký công khai tắt, đăng nhập ẩn danh tắt, email bật |
| 2026-12-26 | Giáo viên duyệt nội dung trang chủ, bỏ phần giáo viên. Xóa file mẫu Vite không còn dùng (`src/App.css`, `src/index.css`, `src/assets/`, `public/icons.svg`, `public/favicon.svg`; vẫn còn trong lịch sử Git) |
| 2026-12-26 | **Đưa GĐ1A lên website thật** (giáo viên cho phép gộp): `main` tiến thẳng `87a2454` → `f4cfbdd`, build và deploy thành công. Kiểm tra https://s97physics.github.io: các trang công khai mở đúng, không tràn ngang trên điện thoại; chưa đăng nhập vào `/admin`, `/student` → `/login`; bản build có đúng dự án Supabase và khóa công khai, không có khóa bí mật; `student-login` chấp nhận nguồn website. Đường dẫn con mở trực tiếp trả mã 404 kèm trang đúng (cách `404.html` của GitHub Pages, chấp nhận). **Chưa thử đăng nhập thật trên website** |
| 2026-12-26 | Lập kế hoạch chi tiết GĐ1B (mục 6), chờ duyệt. Chưa viết mã, chưa thay đổi Supabase |
| 2026-12-26 | Giáo viên duyệt kế hoạch GĐ1B, gồm lịch sử đăng nhập. Làm trước phần không cần `supabase/`: `/admin/classes` và Tổng quan `/admin` (`services/classes.js`, `hooks/useLoad.js`, `LoadState.jsx`, `Admin/*`). Thử với **máy chủ giả**: trùng tên, bấm lưu nhiều lần, không đủ quyền, lớp còn học sinh, mất kết nối đều đúng; 1280 và 375 px không tràn. **Chưa thử với Supabase thật**, chưa commit |
| 2026-12-26 | **GĐ1B Bước 10a, 10b.** Giáo viên mở quyền `supabase/` (vẫn cấm sửa `migrations/`). Đọc migration: **không cần migration mới** (máy chủ đủ quyền ghi; database tự chặn xóa lớp còn học sinh; tên lớp tối đa 20 ký tự, đã sửa ô nhập cho khớp). `admin-students`: thêm `actions.ts`, `input.ts` với 7 thao tác; `create` giữ nguyên. Kiểm thử 9 mục mới (`admin_test.ts`) và 6 mục cũ đạt, chạy bằng Node với supabase-js thật và máy chủ giả. **Chưa** kiểm tra kiểu bằng Deno, **chưa triển khai**, chưa thử với Supabase thật |
| 2026-12-26 | **GĐ1B Bước 10c – triển khai** (giáo viên cho phép): `admin-students` lên VatLyTrucTuyen, phiên bản 3, `verify_jwt` = true; `student-login` không đổi (phiên bản 2). Trước khi triển khai: bản đang chạy khớp bản sao lưu. Sau khi triển khai: 7 file trên máy chủ khớp bản trên máy; không đăng nhập hoặc token giả → 401; website thật vẫn mở được. **Chưa thử các thao tác với phiên giáo viên thật** |
| 2026-12-26 | **GĐ1B Bước 10c đạt 22/22** trên máy chủ thật với phiên giáo viên (`dev-test/admin-check.html`): sửa, cấp PIN, mở khóa tạm, khóa/mở, tạo, xóa; học sinh gọi 8 thao tác đều 403; phiên cũ mất quyền ngay; lịch sử đăng nhập được giữ; tài khoản giáo viên không bị tác động. Sau khi thử: 5 học sinh như cũ, HS10001/HS10002 trở lại tên, lớp ban đầu (PIN mới, không lưu) |
| 2026-12-26 | **Bước 11b, 11c (trên máy):** `/admin/students` (tìm không cần dấu, lọc lớp, thêm, sửa, PIN, khóa/mở, xóa, 10 lần đăng nhập) và phiếu đăng nhập A4, 10 phiếu/trang. Thao tác ghi thử với **máy chủ giả**; đọc danh sách đã thử với dữ liệu thật. Phiếu mới xem mô phỏng trang in, chưa in thật. Chưa commit |
| 2026-12-26 | Giáo viên duyệt mẫu phiếu. **Bước 12a (trên máy):** cài `papaparse` 5.7.2; `utils/studentCsv.js`, `ImportStudents.jsx`: nhận dấu phẩy, chấm phẩy, tab, UTF-8/UTF-16; xem trước, báo dòng lỗi, bỏ qua em trùng họ tên trong lớp (chọn được nếu muốn tạo); tạo lần lượt, dừng khi mất kết nối, nhập lại file để làm tiếp. Xuất CSV không có PIN, chặn công thức. Sửa 2 lỗi phát hiện khi thử: đoán sai dấu phân cách khi file có một học sinh; bấm đúp nút tạo sinh tài khoản trùng. 10 kiểm thử đọc file đạt; giao diện thử với máy chủ giả. **Chưa** nhập CSV vào máy chủ thật, chưa mở file bằng Excel, chưa commit |
| 2026-12-26 | Giáo viên không muốn dùng CSV. **Đổi 12a (trên máy):** gỡ `papaparse`, thêm `fflate` 0.8.4 (MIT, đọc/ghi zip); bỏ `utils/studentCsv.js`, thay bằng `utils/office.js` (đọc bảng trong .xlsx, .docx; tạo .xlsx) và `utils/studentList.js`. Nhập Excel/Word: tự tìm dòng tiêu đề, họ và tên tách hai cột, mỗi trang tính một lớp, không có cột Lớp thì chọn lớp trên màn hình, dòng không có STT (tổng cộng) bị bỏ. Xuất Excel; danh sách và phiếu in hoặc lưu PDF (`PrintOnly.jsx`). File PDF, .doc, .xls không nhập trực tiếp: báo cách lưu lại. Đã thử file tạo bằng `exceljs`, `docx`, với máy chủ giả, 375 px không tràn; file xuất mở được bằng trình xem trước của macOS. **Chưa** thử file từ Word/Excel thật, chưa nhập vào máy chủ thật, chưa in thật, chưa commit |
| 2026-12-26 | **12c, thử nhập trên máy chủ thật (giáo viên cho phép):** nhập file Excel 2 em giả vào lớp Thử 10A: tạo đủ 2 em (HS10004, HS10005), đúng tên, đúng lớp, có 2 phiếu với PIN 8 số, lệnh in nhận đủ 2 phiếu; nhập lại file thì nhận ra 2 em trùng, không tạo thêm. Đã xóa 2 em giả, còn đúng 5 tài khoản cũ. Giáo viên xác nhận bản in danh sách và nút tải file Excel mẫu đều ổn. Chưa kiểm chứng: file thật của trường, đăng nhập bằng PIN vừa cấp |
| 2026-12-26 | **⛔ Điểm dừng 3 qua:** giáo viên đẩy nhánh `giao-dien-s97` và cho phép gộp; `main` = `5bfc98c`, Actions triển khai thành công. Website thật: các trang mở đúng, không tràn ngang; giáo viên đã đăng nhập trên website thật, trang Học sinh đọc đủ 5 em. Mã `supabase/` chưa có trên GitHub |
| 2026-12-26 | Viết kế hoạch chi tiết GĐ2 (mục 6.2), **chờ duyệt**; chưa viết mã, chưa đụng máy chủ. Chờ quyết định G1–G3 |
| 2026-12-26 | Giáo viên duyệt kế hoạch GĐ2 và G1–G3 (cột `topic`; học sinh tự bấm "Đã học xong"; dùng luôn project hiện tại). Bắt đầu 13a |
| 2026-12-26 | **13a, 13b xong (trên máy):** `migrations/20261226010000_gd2_lessons.sql` (6 bảng, 5 hàm, kho `lesson-files`), `rollback/` cùng tên. Thử trên PostgreSQL giả lập (PGlite, cả migration GĐ1A thật): 87/87 mục phân quyền, ràng buộc đạt; hoàn tác rồi chạy lại được. `admin-students`: không xóa học sinh có `enrollments` hoặc `lesson_progress` (chưa triển khai). **Chờ ⛔ 4:** chưa chạy gì trên Supabase |
| 2026-12-26 | **⛔ 4 qua:** giáo viên cho phép; đã chạy migration GĐ2 trên Supabase, triển khai `admin-students` phiên bản 4 (bản 3 giữ ở thư mục tạm). Kiểm tra trên máy chủ thật với vai giáo viên và khách (`dev-test/gd2-check.js`): 23/23 đạt, gồm tải PDF, link tạm, chặn khách; đã xóa dữ liệu thử, còn 5 học sinh. **Chưa** kiểm tra vai học sinh và việc chặn xóa học sinh có dữ liệu trên máy chủ thật |
| 2026-12-26 | **13c xong:** thử vai học sinh trên máy chủ thật bằng HS10001 (giáo viên cho phép cấp PIN mới, PIN không lưu lại): 26/26 đạt, gồm bài ẩn, bài khối khác, link PDF, cấp và thu quyền, không xóa được em đã có dữ liệu học. Đã dọn sạch, còn 5 học sinh |
| 2026-12-26 | **14a–14c (trên máy):** `Courses.jsx`, `LessonEditor.jsx`, `Resources.jsx`, `ExtraCourses.jsx`, `Notifications.jsx`, `Video.jsx`; `services/lessons.js`, `files.js`, `enrollments.js`, `notifications.js`, `write.js`; `utils/video.js`, `lessons.js`. Thêm một đường dẫn so với kiến trúc: `/admin/lessons/:id` (soạn bài). Nút ghi thử với máy chủ giả, đọc thử với máy chủ thật; 375 px không tràn. **Chưa** thử nút ghi của trang mới với máy chủ thật, chưa commit |
| 2026-12-26 | **15a–15b (trên máy):** `Student/Lesson.jsx`, `Course.jsx`, `Dashboard.jsx`, `Notices.jsx`, `services/learning.js`; menu học sinh chỉ có khóa được học; khối lấy từ `get_my_access`, không suy từ mã. Thử với máy chủ giả: đạt, 375 px không tràn. Trên máy chủ thật mới chạy các câu đọc bằng phiên giáo viên (không lỗi, chưa có dữ liệu). **Chưa** thử vai học sinh trên giao diện thật. Giáo viên báo đã thử soạn bài, nhưng lúc kiểm tra máy chủ có 0 bài, 0 file, 0 thông báo nên 14b chưa xác nhận được. Chưa commit |
| 2026-12-26 | **Thử trọn lượt trên máy chủ thật (giáo viên cho phép):** soạn bài, video, PDF, đáp án, hiện bài, đăng thông báo bằng giao diện; HS10001 (PIN mới, không lưu lại) xem bài, mở PDF, học tiếp, đánh dấu học xong, đăng xuất: đạt. Đã xóa hết dữ liệu thử: 0 bài, 0 file, 0 thông báo, còn 5 học sinh. Sửa chấm vàng thừa ở vòng tiến độ khi bằng 0. Chưa commit |
