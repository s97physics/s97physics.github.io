# PROJECT STATUS – Physics Learning Website

> File này ghi lại tiến độ, kiến trúc, quyết định kỹ thuật và việc tiếp theo.
> Cập nhật sau mỗi giai đoạn.

| | |
|---|---|
| Repository | `s97physics/s97physics.github.io` (nhánh `main`) |
| Website | https://s97physics.github.io/ |
| Giai đoạn hiện tại | **GĐ1A – Bước 0** (rà soát, đồng bộ tài liệu) xong; chờ duyệt để sang Bước 1 (chạy migration). Migration GĐ1A đã viết, **chưa chạy** |
| Cập nhật lần cuối | 2026-12-17 |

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
| 1A | Nền tảng và xác thực (bắt đầu bằng kiểm chứng đăng nhập) | 🟡 Kế hoạch đã duyệt (mục 6.1-F). Bước 0 xong; migration đã viết, **chưa chạy**; Edge Function, giao diện chưa viết |
| 1B | Quản lý lớp và học sinh | ⬜ |
| 2 | Khóa học, quyền học bổ sung, bài học, học liệu, video, tiến độ, thông báo | ⬜ |
| 3 | Câu hỏi 3 dạng, đề, làm bài, chấm điểm, xem đáp án, nhắc bài chưa hoàn thành | ⬜ |
| 4 | Thời gian học, dashboard theo dõi, xuất CSV | ⬜ |
| 5 | Kiểm thử bảo mật / điện thoại / tải, tối ưu, project production | ⬜ |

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

- **Git:** nhánh `main`, đồng bộ `origin/main`, 1 commit.
  - **Chưa commit:** `docs/`, `PROJECT_STATUS.md`, `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, thư mục `supabase/`.
- **Supabase CLI 3.6.0** (devDependency), đã `init` và `link` với project dev VatLyTrucTuyen. Cấu hình: `supabase/config.jsonc`.
- **Migration** `supabase/migrations/20261217010000_gd1a_auth.sql`: đã viết, **chưa chạy** lên Supabase.
- **Công cụ:** Node.js 26.15, npm 11.21, React 19.3, Vite 8.4, oxlint 1.94.
- **Nội dung:** trang mẫu của Vite; chưa có router, chưa kết nối backend.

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
| 1 project dev; project production sạch ở GĐ5 | Không dùng dữ liệu mẫu trong production |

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
| 1A-7 | `/login`: tab Học sinh (mã + PIN) / Giáo viên (email + mật khẩu); chỉ **thông báo chung** khi sai hoặc bị giới hạn: không báo số lần còn lại, ngưỡng hay giờ hết khóa (P5, ARCHITECTURE 5.3) | Chỉ làm sau khi 1A-1 đạt |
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
| 1B-7 | Cài `papaparse`; import CSV (mẫu `Họ tên, Lớp`, báo dòng lỗi); export CSV (không có PIN) |
| 1B-8 | In / tải phiếu đăng nhập (mã + PIN) sau khi tạo hoặc cấp lại PIN |
| 1B-9 | `/admin`: tổng số học sinh, số đang hoạt động / bị khóa, số theo lớp |

**Kiểm tra cuối GĐ1B:**
- Import CSV tạo đúng mã, đúng lớp; dòng lỗi được báo rõ.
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
| 1 | Chạy migration lên project dev | `npx supabase db push` | ✋ Cho phép; tự gõ mật khẩu database nếu được hỏi |
| 2 | Kiểm tra sau migration (P4, V2) | Truy vấn **chỉ đọc**, `db advisors`; không đạt thì dừng | Đọc báo cáo |
| 3 | Trang thử tối giản (chỉ trên máy, Git bỏ qua) | Dựng trang; cài `@supabase/supabase-js` | Tự đăng nhập tài khoản giáo viên |
| 4 | KV3 → cấp quyền admin → KV1 (cùng một phiên) | Kiểm KV3, KV1; chuẩn bị lệnh SQL | Chạy lệnh SQL cấp quyền trong SQL Editor (SUPABASE_SETUP Bước 9) |
| 5 | Viết, triển khai `student-login`, `admin-students` (chỉ "tạo") | Viết, trình bày, triển khai bằng CLI | ✋ Cho phép triển khai; thêm secret `ALLOWED_ORIGIN` |
| 6 | Tạo 1 lớp thử + 2 học sinh thử; chạy K1–K13, KV2, KV4, KV5 | Chạy kiểm thử (K12, K13 ghi dữ liệu thử qua `db query`) | ✋ Cho phép tạo/ghi dữ liệu thử trên project dev |
| ⛔ 1 | Báo cáo kiểm chứng đăng nhập + số liệu K11. Không đạt thì dừng, nêu phương án | Báo cáo | Duyệt; tự chỉnh Rate Limits nếu cần |
| 7 | Nội dung trang chủ | — | Cung cấp tên website, giới thiệu, thông tin giáo viên, logo |
| 8 | Giao diện GĐ1A (`react-router`, trang chủ, `/login`, điều hướng, đăng xuất, khung `/student` `/admin`, sáng/tối); xóa trang thử | Viết, kiểm tra trên trình duyệt | Xem thử; duyệt câu chữ thông báo đăng nhập (P5) |
| 9 | Biến môi trường trong workflow, `README.md`, `index.html` tiếng Việt | Viết | Thêm 2 GitHub **Variables** công khai (không phải Secrets) |
| ⛔ 2 | Kiểm tra cuối GĐ1A | Báo cáo | ✋ Cho phép commit/push (push lên `main` = website thật thay đổi) |
| 10–12 | GĐ1B: `admin-students` đủ chức năng; trang lớp, học sinh, CSV (`papaparse`), phiếu đăng nhập, tổng quan; kiểm thử | Viết, triển khai, kiểm thử | ✋ Cho phép triển khai; duyệt mẫu phiếu |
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

## 7. Lộ trình các giai đoạn sau (tóm tắt)

| GĐ | Nội dung chính |
|---|---|
| 2 | 3 khóa học<br>Cấp quyền học bổ sung (`enrollments`) trong trang học sinh<br>Bài học: tạo, sửa, xóa, sắp xếp, ẩn/hiện<br>Link video nhúng; PDF + văn bản (lý thuyết, bài tập, đáp án)<br>Học sinh xem bài của khóa được học; ghi bài đã mở / hoàn thành<br>Thông báo đơn giản |
| 3 | Cài `katex`<br>Ngân hàng câu hỏi 3 dạng (ô LaTeX có xem trước; upload hình đề bài và lời giải)<br>Bài luyện tập cuối bài và đề kiểm tra<br>Giao diện làm bài; chấm điểm; xem đáp án theo quy tắc X5<br>Ô "Cần nhắc nhở" cho giáo viên<br>Kiểm thử tự động cho hàm đọc số và hàm chấm |
| 4 | Heartbeat và thời gian học<br>Dashboard: bài đã học, thời gian học, luyện tập đã/chưa hoàn thành, điểm, số lần làm, lịch sử<br>Bộ lọc; xuất CSV |
| 5 | Rà soát bảo mật<br>Kiểm thử điện thoại, phòng máy, tải<br>Tối ưu<br>Project production sạch<br>Hướng dẫn sử dụng |

---

## 8. Việc tiếp theo

1. **Giáo viên (cùng ChatGPT):** rà soát kết quả Bước 0 (CLAUDE_REPORT.md).
2. **Giáo viên:** quyết định có cho commit + push **chỉ tài liệu và thư mục `supabase/`** hay chưa (danh sách file trong CLAUDE_REPORT.md). Push lên `main` sẽ chạy lại quy trình triển khai, nhưng **không** đổi giao diện website vì không đụng tới `src/`.
3. **Giáo viên:** cho phép chuyển sang Bước 1 (chạy migration lên project dev).
4. **Giáo viên:** tự kiểm tra lại "Allow anonymous sign-ins" đang tắt và Email provider đang bật.
5. Sau Bước 1: kiểm tra chỉ đọc (Bước 2), gồm xác minh chủ sở hữu hàm/bảng và cột `not_after` (ARCHITECTURE 5.8).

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
