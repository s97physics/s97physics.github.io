# Kiến trúc hệ thống – Physics Learning Website

> Trạng thái: **v3.1 đã xác nhận; v3.2 (đăng nhập, thu hồi phiên) chờ giáo viên duyệt.** Migration GĐ1A đã viết, **chưa chạy** (2026-12-17).
> v3 (2026-12-16): đơn giản hóa theo nguyên tắc "chỉ làm đúng phạm vi đã yêu cầu".
> v3.1 bổ sung (2026-12-17):
> - Làm rõ "phiếu vào cửa" chỉ là bước nội bộ sau khi PIN đúng, không thay PIN.
> - Thêm K11 (đăng nhập đồng thời).
> - Giữ nguyên Rate Limits cho tới khi có kết quả K11.
> - Bảo vệ thao tác cấp lại PIN.
>
> v3.2 (2026-12-17, **chờ giáo viên duyệt**):
> - Thu hồi phiên **chỉ đọc** `auth.sessions` (không ghi vào bảng của Supabase Auth). Phiên học sinh chỉ hợp lệ khi do `student-login` cấp (ghi `login_events.session_id`) **sau** `pin_updated_at`.
> - Thêm 1 cột `login_events.session_id` (không thêm bảng).
> - `student-login` tự đổi phiếu lấy phiên **ở máy chủ** rồi kiểm tra lại PIN trước khi trả phiên, để đóng khe hở "đăng nhập bằng PIN cũ đúng lúc cấp PIN mới". Phiếu không còn rời máy chủ.
> - Thêm K13 (đăng nhập trùng lúc cấp PIN).
> - `has_live_session()` kiểm tra thêm trạng thái tài khoản: học sinh bị tạm ngưng không đọc được gì bằng token cũ, kể cả hồ sơ của mình (P1).
>
> **Quy định chính thức về câu hỏi (giáo viên chốt 2026-12-17; GĐ3, chưa có mã):** đúng 3 dạng (một đáp án, Đúng/Sai, trả lời ngắn), không tự luận. Đúng/Sai **cố định 4 phát biểu a, b, c, d**, chấm theo số phát biểu đúng **theo cách tính điểm chính thức của Bộ GD&ĐT**. Trả lời ngắn: đáp án chuẩn **tối đa 4 ký tự**, số nguyên/thập phân/âm, **không** ký hiệu khoa học. Thay toàn bộ đề xuất Q1–Q3 trước đó (số phát biểu linh hoạt, chia đều điểm, nhận ký hiệu khoa học). Không thêm bảng. C1–C3 đã được giáo viên xác nhận (mục 7.4).
>
> v3.1 (2026-12-16): giáo viên đã chốt X1–X7; rà soát lần cuối 6 nguyên tắc (dạng câu hỏi, chấm trả lời ngắn, Đúng/Sai cố định, kiểm chứng đăng nhập, phạm vi GĐ1, không tự mở rộng).
> - Thêm lại `enrollments`, chỉ dùng cho cấp quyền bổ sung (19 bảng).
> - Không khóa IP, chỉ giới hạn tốc độ.
> - Đề kiểm tra xem đáp án sau khi đóng đề.
> - Hình lời giải riêng tư.
> - Nhắc giáo viên về bài luyện tập chưa hoàn thành.
> Chưa có mã chức năng nào được viết theo tài liệu này.

Mục lục:

1. Nguyên tắc
2. Kiến trúc tổng thể
3. Frontend
4. Database: 19 bảng, chia theo giai đoạn
5. Đăng nhập mã học sinh + PIN, khóa tạm thời
6. Phân quyền Admin / Student và RLS
7. Ba dạng câu hỏi
8. Làm bài và chấm điểm
9. Theo dõi học tập
10. File, hình ảnh, video
11. Cấu trúc thư mục
12. Biến môi trường

---

## 1. Nguyên tắc

- Website quy mô nhỏ/vừa, **một giáo viên quản lý**. Ưu tiên đơn giản, dễ hiểu, dễ bảo trì.
- Chỉ xây đúng các chức năng đã yêu cầu. Không thiết kế trước cho nhu cầu chưa có.
- **Ngoài phạm vi:**
  - Chat, diễn đàn, mạng xã hội
  - Thanh toán, đăng ký công khai
  - Nhiều cấp quản trị
  - AI sinh câu hỏi/đề
  - Trình soạn thảo công thức riêng
  - Thống kê phức tạp
- Dùng tối đa chức năng có sẵn của Supabase. Edge Function chỉ dùng cho thao tác đặc quyền.
- Không tự mở rộng kiến trúc, thêm bảng hoặc thêm chức năng nếu không thực sự cần thiết. Mọi thay đổi ngoài tài liệu này phải được giáo viên đồng ý trước.

---

## 2. Kiến trúc tổng thể

```
 Trình duyệt (học sinh / giáo viên)
   │  tải giao diện
   ▼
 GitHub Pages ─ https://s97physics.github.io/   (chỉ giao diện React, không bí mật, không dữ liệu)
   │  supabase-js + publishable key (khóa công khai)
   ▼
 Supabase
   ├─ Auth ............. phiên đăng nhập (JWT)
   ├─ PostgreSQL + RLS . dữ liệu; mỗi người chỉ thấy phần được phép
   ├─ Hàm SQL (RPC) .... làm bài, chấm điểm, ghi tiến độ, heartbeat
   ├─ Edge Functions ... 2 hàm: student-login, admin-students
   └─ Storage .......... PDF bài học, hình đề bài, hình lời giải (đều riêng tư, có kiểm tra quyền)
```

- **Không có server riêng.**
- **Không tin trình duyệt:** vai trò, quyền, đáp án, điểm, thời gian đều do database quyết định.
- **Khóa `service_role` chỉ nằm trong Supabase**, không bao giờ ở frontend hay GitHub.

---

## 3. Frontend

| Thành phần | Lựa chọn |
|---|---|
| Khung | React 19 + Vite 8 (đang có) |
| Điều hướng | `react-router`, `BrowserRouter`; build copy `index.html` → `404.html` cho GitHub Pages |
| CSS | CSS Modules + `styles/tokens.css` (biến màu, nền sáng/tối) |
| Công thức | `katex`: giáo viên gõ LaTeX, VD `$v = \dfrac{s}{t}$` |
| CSV | `papaparse` (import/export danh sách học sinh) |

**Thư viện cài thêm (4):** `react-router`, `@supabase/supabase-js`, `papaparse`, `katex`.

### 3.1. Route

```
CÔNG KHAI   /  ·  /login  ·  /forbidden

STUDENT     /student                   Tổng quan: khóa học, tiến độ, bài gần nhất, kết quả gần đây
            /student/courses/:grade    Bài giảng | Bài luyện tập | Đề kiểm tra
            /student/lessons/:id       Bài học
            /student/results           Lịch sử làm bài
            /student/attempt/:id       Làm bài (giao diện riêng, toàn màn hình)
            /student/review/:id        Kết quả, đáp án, lời giải

ADMIN       /admin                     Dashboard
            /admin/students            Học sinh
            /admin/classes             Lớp
            /admin/courses             Khóa học, bài học, học liệu
            /admin/questions           Ngân hàng câu hỏi
            /admin/assessments         Bài luyện tập, đề kiểm tra
            /admin/progress            Tiến độ, điểm, lịch sử làm bài
            /admin/notifications       Thông báo
```

### 3.2. Layout

| Layout | Dùng cho |
|---|---|
| `PublicLayout` | Trang chủ, đăng nhập |
| `StudentLayout` | Khu học sinh: không có bất kỳ liên kết quản trị nào |
| `AdminLayout` | Khu quản trị: mã tải riêng (lazy), học sinh không tải về |
| `ExamLayout` | Làm bài: header tên đề + số câu, mục lục câu, đồng hồ, thanh tiến độ, nút nộp |

**Màu sắc:**

| Vai trò | Màu |
|---|---|
| Navy | `#14213D` |
| Tím đậm | `#3A2D7D` |
| Vàng cam nhấn | `#F5A524` |
| Nền sáng | `#F6F7FB` |
| Nền tối | `#0E1424` |

---

## 4. Database: 19 bảng, chia theo giai đoạn

Quy ước chung:
- Khóa chính `uuid`; `created_at` / `updated_at` khi cần.
- Trạng thái dùng `text` + `CHECK`.
- Điểm và đáp số dùng kiểu **`numeric` không giới hạn độ chính xác** (khai báo `numeric`, **không** ghi `numeric(p,s)`): số thập phân chính xác, không bị làm tròn về một số chữ số cố định. Phép nhân hai số `numeric` cho kết quả chính xác (VD 0,25 × 0,1 = 0,025). Áp dụng cho: `questions.default_points`, `assessment_questions.points`, `attempt_answers.points`, `attempt_answers.awarded_points`, `attempts.score`, `attempts.max_score`, `assessments.pass_score`, `question_keys.correct_value`, `question_keys.tolerance`, `attempt_answers.answer_value`. Không đặt giới hạn số chữ số thập phân hay giá trị tối đa khi chưa có căn cứ.
- **Không** dùng `real`, `double precision` (số thực dấu phẩy động) cho điểm hay đáp số, kể cả trong hàm chấm. Giao diện gửi số lên server dưới dạng **chuỗi đã chuẩn hóa** (VD `"0.25"`), không qua phép tính số thực của JavaScript.
- Thống kê theo ngày dùng múi giờ `Asia/Ho_Chi_Minh`.

### 4.1. Bảng tổng hợp

| GĐ | Bảng | Chức năng | Học sinh đọc trực tiếp? |
|---|---|---|---|
| **1** | `profiles` | Mọi tài khoản: họ tên, **vai trò** (`admin`/`student`) | Dòng của mình |
| **1** | `classes` | Lớp (`11A1`) và khối (10/11/12) | Không (tên lớp, khối của mình lấy qua `get_my_access()`) |
| **1** | `students` | Mã học sinh, lớp, trạng thái (hoạt động/khóa) | Không (mã, trạng thái của mình lấy qua `get_my_access()`) |
| **1** | `student_credentials` | **PIN đã băm** + thời điểm hết khóa tạm | **Không bao giờ** |
| **1** | `login_events` | Mỗi lần đăng nhập đúng/sai: dùng cho khóa tạm **và** lịch sử đăng nhập | Không |
| 2 | `courses` | 3 khóa: Vật lí 10, 11, 12 | Có (khóa đã công khai) |
| 2 | `enrollments` | **Chỉ lưu quyền học bổ sung** (VD học sinh lớp 12 được học thêm Vật lí 11). Quyền theo khối **không** cần bản ghi | Của mình |
| 2 | `lessons` | Bài học: tiêu đề, link video, thứ tự, ẩn/hiện | Bài thuộc khóa được học |
| 2 | `lesson_resources` | Tài liệu của bài: lý thuyết, bài tập, đáp án (PDF / link / văn bản) | Bài thuộc khóa được học |
| 2 | `lesson_progress` | Học sinh đã mở / đã hoàn thành bài nào | Của mình |
| 2 | `notifications` | Thông báo hiển thị ở trang chủ | Có (đã đăng) |
| 3 | `questions` | Ngân hàng câu hỏi: dạng, nội dung, hình, điểm mặc định | **Không** (nhận qua RPC khi làm bài) |
| 3 | `question_items` | Phương án A, B, C, D… (dạng 1) hoặc **đúng 4** phát biểu a, b, c, d (dạng 2) | **Không** (nhận qua RPC) |
| 3 | `question_keys` | **Đáp án + lời giải**, tách riêng | **Không bao giờ** |
| 3 | `assessments` | Bài luyện tập **và** đề kiểm tra (cột `kind`) | Đề đã công khai của khóa được học |
| 3 | `assessment_questions` | Câu nào trong đề nào, điểm từng câu | Không |
| 3 | `attempts` | Mỗi lượt làm bài: thời gian, tổng điểm, số câu đúng/sai/trống | Của mình |
| 3 | `attempt_answers` | Câu trả lời và kết quả từng câu trong một lượt | **Không** (qua RPC, theo quy tắc xem đáp án mục 8.6) |
| 4 | `learning_sessions` | Phiên học: thời gian học thực tế | Không |

### 4.2. Thay đổi so với v2 (21 → 19 bảng)

| Thay đổi | Lý do |
|---|---|
| `enrollments` **chỉ dùng cho ngoại lệ** | Quyền mặc định tính theo khối của lớp, không cần bản ghi. Bảng chỉ lưu các trường hợp giáo viên cấp thêm (v3.1) |
| `question_options` + `question_statements` → **`question_items`** | Cả hai đều là "các ý của câu hỏi" (nhãn, nội dung, hình). Một bảng thì một giao diện nhập, một đoạn mã |
| `statement_keys` → **gộp vào `question_keys`** | Dạng Đúng/Sai cố định 4 phát biểu, nên đáp án Đ/S và lời giải từng phát biểu lưu ngay trong một dòng (mảng **đúng 4** phần tử, ràng buộc bằng `CHECK`) |
| **Bỏ** `attempt_statement_answers` | Tương tự: lựa chọn và kết quả **riêng từng phát biểu** lưu trong `attempt_answers` (mảng đúng 4 phần tử, phần tử thứ k ứng với phát biểu thứ k) |
| **Thêm** `student_credentials` | Bắt buộc cho yêu cầu mới "khóa tạm thời khi nhập sai" (mục 5) |
| `login_events` | Giữ lại, nay dùng thêm để đếm số lần sai |

`assessments` vẫn gộp bài luyện tập và đề kiểm tra, phân biệt bằng `kind`, như đã thống nhất.

### 4.3. Chi tiết cột

#### Giai đoạn 1

**`profiles`**
- `id`: FK → `auth.users`
- `role`: `admin` | `student`; mặc định `student`; **người dùng không sửa được**
- `full_name`, `created_at`, `updated_at`

**`classes`**
- `id`
- `name`: UNIQUE, VD `11A1`
- `grade`: 10 | 11 | 12
- `created_at`, `updated_at`

**`students`**
- `id`: FK → `profiles`
- `student_code`: UNIQUE, VD `HS11001`
- `class_id`: FK → `classes`
- `status`: `active` | `disabled`
- `created_at`, `updated_at`

Index: `class_id`.

**`student_credentials`** (riêng tư tuyệt đối: không có chính sách RLS nào, chỉ Edge Function đọc/ghi)
- `student_id`: PK, FK → `students`
- `pin_hash`: bcrypt, qua `pgcrypto`
- `locked_until`: timestamptz, có thể trống
- `pin_updated_at`

**`login_events`**
- `id`
- `student_id`: có thể trống khi gõ sai mã
- `student_code`
- `success`: boolean
- `ip`
- `session_id`: phiên Supabase Auth do `student-login` cấp (chỉ ở dòng đăng nhập đúng; v3.2)
- `created_at`

Index: `(ip, created_at desc)`, `(student_id, created_at desc)`, `(session_id)`.

#### Giai đoạn 2

- **`courses`**: `grade` UNIQUE, `title`, `description`, `is_published`.
- **`enrollments`**: `student_id` + `course_id` (PK), `created_at`.
  - Chỉ tạo khi giáo viên **cấp thêm** khóa ngoài khối.
  - Quyền học một khóa = khóa đúng khối của lớp **HOẶC** có dòng trong `enrollments`.
- **`lessons`**: `course_id`, `title`, `summary`, `video_url`, `position`, `is_published`.
- **`lesson_resources`**: `lesson_id`, `kind` (`theory` | `exercise` | `answer`), `title`, một trong ba nguồn: `storage_path` (PDF) / `external_url` / `body` (văn bản, có LaTeX), `position`.
- **`lesson_progress`**: `student_id` + `lesson_id` (PK), `first_opened_at`, `last_opened_at`, `completed_at`.
- **`notifications`**: `title`, `body`, `is_published`, `published_at`.
  - Thông báo đơn giản của giáo viên, hiển thị trên trang chủ và trang học sinh.
  - Lời nhắc **cho giáo viên** về học sinh chưa hoàn thành bài luyện tập **không** lưu ở bảng này (xem mục 9).

#### Giai đoạn 3: xem mục 7 và 8

#### Giai đoạn 4

**`learning_sessions`**: `student_id`, `started_at`, `last_seen_at`, `ended_at`, `active_seconds`.

### 4.4. Migration

- Mỗi giai đoạn thêm file SQL mới trong `supabase/migrations/`, chỉ tạo các bảng của giai đoạn đó.
- Áp dụng bằng `npx supabase db push`; dự phòng là SQL Editor.
- Không sửa file đã chạy.

---

## 5. Đăng nhập mã học sinh + PIN, khóa tạm thời

### 5.1. Vấn đề cần giải quyết

Yêu cầu mới: **giới hạn số lần nhập sai và khóa tạm thời từng tài khoản**, đồng thời **không nới giới hạn của Supabase một cách thiếu kiểm soát**.

Nếu dùng PIN làm mật khẩu Supabase Auth như bản v2 thì có hai vấn đề:
- Gói miễn phí của Supabase **không có** chức năng khóa theo tài khoản.
- Ai cũng có thể gọi thẳng vào Auth để thử PIN mà không đi qua bất kỳ lớp kiểm tra nào của ta.

Vì vậy phải điều chỉnh cách xác thực như sau.

### 5.2. Cách làm v3

```
Học sinh nhập HS11001 + PIN
        │
        ▼
Edge Function  student-login  (mọi bước dưới đây ở MÁY CHỦ)
  1. Mã có tồn tại, tài khoản đang hoạt động?
  2. Đang bị khóa tạm (locked_until > now)?          → "Tạm khóa, thử lại sau X phút"
  3. IP này gửi quá nhanh (vượt tốc độ cho phép)?     → "Vui lòng đợi vài giây" (không khóa)
  4. So PIN với pin_hash (bcrypt)   [verify_student_pin, khóa dòng student_credentials]
       sai → ghi login_events(success = false);
             đủ 5 lần sai liên tiếp trong 15 phút → locked_until = now + 15 phút
       đúng → ghi nhớ pin_version (= pin_updated_at)
  5. Xin Supabase Auth "phiếu vào cửa" (admin generateLink, không gửi email)
  6. Đổi phiếu lấy phiên ngay tại máy chủ (verifyOtp)  → access + refresh token
  7. confirm_student_session(học sinh, pin_version, session_id)  [khóa dòng, đợi nếu đang cấp PIN]
       sai (PIN vừa được cấp lại / tài khoản vừa bị tạm ngưng)
           → đăng xuất phiên vừa tạo (auth.admin.signOut), báo "Mã học sinh hoặc PIN không đúng"
       đúng → ghi login_events(success = true, session_id) → trả access + refresh token về trình duyệt
     (Chỉ phiên được ghi ở bước 7 mới đọc được dữ liệu)
        │
        ▼
Trình duyệt: supabase.auth.setSession(token)  →  phiên đăng nhập chuẩn của Supabase
```

Những điểm chính:
- **Vẫn dùng Supabase Auth** cho phiên đăng nhập, JWT, tự gia hạn, đăng xuất. Mỗi học sinh vẫn có tài khoản Auth với email nội bộ `hs11001@hocsinh.s97physics.internal`, không phải email thật.
- **PIN được băm bcrypt** trong `student_credentials`, không bao giờ lưu dạng văn bản.
- **Mật khẩu Auth** của học sinh là một chuỗi ngẫu nhiên 64 ký tự, sinh ra rồi **bỏ đi ngay**, không ai biết. Vì vậy gọi thẳng vào Auth để dò mật khẩu là vô ích. Mọi lần thử PIN **bắt buộc** đi qua `student-login`, nơi có đếm sai và khóa tạm.
- **Không có đăng ký công khai, không có quên mật khẩu.**

### 5.3. Giới hạn đăng nhập sai (đã chốt)

**Ưu tiên giới hạn theo tài khoản, kết hợp kiểm soát tốc độ theo IP. Không bao giờ khóa cả IP.**

| Quy tắc | Thông số | Ảnh hưởng |
|---|---|---|
| **Khóa theo tài khoản** | Sai **5 lần liên tiếp** trong 15 phút → **chỉ tài khoản đó** bị khóa **15 phút** | Chỉ học sinh nhập sai bị ảnh hưởng |
| **Kiểm soát tốc độ theo IP** | Tối đa **120 lượt gửi đăng nhập / phút** từ một IP (đúng và sai đều tính) | Vượt mức thì yêu cầu **đợi vài giây** rồi thử lại. **Không khóa**, tự hết sau 1 phút |
| Mở khóa sớm | Admin bấm "Mở khóa" hoặc "Cấp PIN mới" (GĐ1B) | |

**Vì sao an toàn mà không ảnh hưởng cả lớp:**
- Một học sinh gõ sai **chỉ khóa tài khoản của chính em đó**. Các bạn cùng phòng máy vẫn đăng nhập bình thường.
- Một lớp 40 học sinh đăng nhập cùng lúc (kể cả gõ sai vài lần) vẫn dưới 120 lượt/phút. Hai lớp cùng lúc cũng chỉ bị chậm vài giây, không bị khóa.
- **Dò PIN là vô vọng:** mỗi tài khoản chỉ thử được 5 lần / 15 phút ≈ 480 lần/ngày, trong khi PIN có 100 triệu khả năng. Dò trúng một tài khoản mất trung bình hơn 280 năm.
- Kẻ dò dùng một IP để thử nhiều tài khoản thì bị giới hạn tốc độ IP làm chậm. Đồng thời từng tài khoản vẫn bị khóa sau 5 lần sai.

Mọi lần thử được ghi vào `login_events` (mã, đúng/sai, IP, thời gian). Bảng này dùng để đếm và cũng là lịch sử đăng nhập cho giáo viên.

**Thông báo cho học sinh (đã chốt P5, 2026-12-17):** **không** hiển thị số lần thử còn lại, **không** tiết lộ ngưỡng (5 lần, 15 phút, 120 lượt/phút) hay thời điểm hết khóa. `verify_student_pin` trả chi tiết (`attempts_left`, `locked_until`, `disabled`, `retry_after_seconds`) **chỉ cho Edge Function**; `student-login` **không** chuyển các chi tiết này xuống trình duyệt mà đổi thành thông báo chung:

| Kết quả ở máy chủ | Học sinh thấy (đề xuất câu chữ, chờ giáo viên duyệt ở Bước 8 của PROJECT_STATUS 6.1-F) |
|---|---|
| Mã không tồn tại, PIN sai, tài khoản đang bị khóa tạm, tài khoản ngừng hoạt động | "Mã học sinh hoặc PIN không đúng, hoặc tài khoản tạm thời chưa đăng nhập được. Hãy thử lại sau hoặc liên hệ giáo viên." |
| Quá nhiều lượt từ cùng một mạng (giới hạn IP) | "Hệ thống đang bận, vui lòng đợi một lát rồi thử lại." |

Giáo viên vẫn xem được trạng thái khóa tạm và lịch sử đăng nhập trong trang quản trị (GĐ1B).

### 5.4. Giới hạn có sẵn của Supabase (không nới thiếu kiểm soát)

| Giới hạn Supabase | Thiết lập | Lý do |
|---|---|---|
| Đăng nhập bằng mật khẩu (theo IP) | **Giữ mặc định** | Chỉ giáo viên dùng. Học sinh không đăng nhập bằng mật khẩu Auth |
| Xác minh phiếu đăng nhập (Token verifications, theo IP) | **Giữ nguyên mức hiện tại** cho tới khi có kết quả kiểm thử K11. Sau đó giáo viên quyết định mức mới dựa trên số liệu. **Lưu ý v3.2:** phiếu được đổi ở máy chủ, nên Supabase có thể tính giới hạn theo IP của Edge Function (chung cho mọi học sinh) thay vì IP của học sinh. K11 phải đo điều này | Mỗi lần đăng nhập đúng dùng 1 lượt. Phiếu chỉ được cấp **sau khi** PIN đúng và không đoán được, nên nâng mức này (nếu cần) không mở thêm khả năng dò PIN |
| Các mục khác | Giữ mặc định | |

### 5.5. Edge Function `admin-students` (chỉ admin)

| Thao tác | Việc hàm làm |
|---|---|
| Tạo một / Import CSV | Sinh mã tiếp theo (`HS` + khối + 3 số), sinh PIN 8 số, tạo user Auth + `profiles` + `students` + `student_credentials` |
| Cấp PIN mới | Sinh PIN mới, băm, ghi; xóa khóa tạm; PIN cũ hết hiệu lực ngay; **thu hồi các phiên đang mở** của học sinh đó; giới hạn 30 lần cấp lại / 10 phút cho mỗi admin |
| Mở khóa | Xóa `locked_until` |
| Khóa / mở tài khoản | `students.status` + chặn trong Auth. **Mở lại tài khoản = cấp PIN mới** (để mọi phiên cũ không sống lại) |
| Sửa thông tin | Họ tên, lớp |
| Xóa | **Ưu tiên "Khóa" (ngừng hoạt động)**, không xóa dữ liệu (đã chốt 2026-12-17). **Xóa vĩnh viễn** chỉ được phép khi học sinh **chưa có** dữ liệu học tập hay lịch sử làm bài; nếu có thì từ chối và gợi ý "Khóa". Xác nhận hai lần. Chi tiết: mục 5.5.1 |

- **PIN chỉ hiện một lần** cho giáo viên (in phiếu / tải CSV). Quên PIN thì cấp PIN mới.
- Edge Function luôn kiểm tra **ở máy chủ**, trước khi làm bất cứ việc gì:
  1. Lấy JWT của người gọi từ header (cổng Supabase cũng có thể kiểm tra JWT, nhưng an toàn **không** phụ thuộc vào bước này).
  2. Gọi `is_admin()` **bằng chính JWT đó**: database tự kiểm tra chữ ký JWT, `profiles.role = 'admin'` và phiên còn hiệu lực (`has_live_session()`).
  3. Bỏ qua mọi thông tin vai trò do trình duyệt gửi lên.

  Học sinh có phiên hợp lệ vẫn bị từ chối (403).
- Chỉ có **một** vai trò quản trị là `admin`, dành cho giáo viên.

#### 5.5.1. Quy tắc xóa học sinh (đã chốt 2026-12-17)

- **Mặc định là "Khóa"** (`students.status = 'disabled'` + chặn trong Auth): học sinh không đăng nhập được, toàn bộ dữ liệu giữ nguyên, mở lại được (mở lại = cấp PIN mới).
- **Xóa vĩnh viễn** chỉ khi bảo đảm không mất dữ liệu liên quan:
  1. `admin-students` kiểm tra ở máy chủ: học sinh **không có** dòng nào trong các bảng dữ liệu học tập (GĐ2: `enrollments`, `lesson_progress`; GĐ3: `attempts`; GĐ4: `learning_sessions`). Có thì từ chối, báo "Học sinh đã có dữ liệu học tập, chỉ có thể khóa".
  2. **Database cũng chặn:** mọi khóa ngoại tới `students` ở các bảng dữ liệu học tập (GĐ2–4) dùng `ON DELETE RESTRICT`, không dùng `CASCADE`. Vì vậy dù hàm có lỗi, database vẫn không cho xóa học sinh còn dữ liệu.
  3. Ở GĐ1B các bảng trên chưa tồn tại, nên học sinh nào cũng chưa có dữ liệu học tập; quy tắc vẫn được cài sẵn để áp dụng khi thêm bảng.
- Khi xóa vĩnh viễn: xóa user Auth → `profiles`, `students`, `student_credentials` bị xóa theo (khóa ngoại hiện có). Lịch sử đăng nhập `login_events` **được giữ** (`student_id` thành trống, còn `student_code`).

### 5.6. Giáo viên (admin)

- Đăng nhập bằng email thật + mật khẩu mạnh qua Supabase Auth: tab "Giáo viên" trên cùng trang `/login`.
- Tài khoản tạo trên Dashboard, nâng quyền bằng một lệnh SQL. **Không có giao diện tự nâng quyền.**

### 5.7. Phiên đăng nhập và đăng xuất

- `supabase-js` giữ phiên và tự gia hạn.
- **Đăng xuất:** đóng phiên học → `signOut({ scope: 'local' })` → về `/login`. Dùng `local` để giáo viên đăng xuất ở một máy không bị đăng xuất ở máy khác. Theo tài liệu supabase-js: thư viện **xóa phiên trên trình duyệt trước**, rồi **cố gắng** báo máy chủ; máy chủ (mã nguồn Supabase Auth, `LogoutSession`) **xóa hẳn** dòng `auth.sessions` của phiên đó (refresh token bị xóa theo do khóa ngoại `ON DELETE CASCADE`).
  - **Giới hạn đã biết (V3):** nếu lời gọi lên máy chủ thất bại (mất mạng), dòng phiên **vẫn còn** trên máy chủ; ai đã sao chép được refresh token từ trước vẫn dùng được (gói miễn phí: refresh token không tự hết hạn). Rủi ro Thấp–Trung bình. Xử lý: giao diện (Bước 8 của PROJECT_STATUS 6.1-F) kiểm tra kết quả đăng xuất trên máy chủ và báo nếu thất bại; nghi lộ token thì giáo viên cấp lại PIN (chặn ngay).
- **Mã truy cập (JWT) cũ:** JWT được ký và tự hợp lệ tới khi hết hạn (~1 giờ); kết thúc phiên **không** làm JWT mất hiệu lực. Vì vậy mọi kiểm tra quyền (`is_admin()`, `is_active_student()`, `get_my_access()`, quy tắc đọc `profiles`) đều gọi `has_live_session()`, hàm **chỉ đọc** `auth.sessions`:
  1. Mọi tài khoản: phiên ghi trong JWT (`session_id`) còn trong `auth.sessions` (cách Supabase hướng dẫn chính thức) và có hồ sơ `profiles`. Đăng xuất → Supabase Auth tự xóa phiên → JWT cũ không đọc được gì. **Phân loại theo `profiles.role`**, không theo việc có dòng `students` hay không: `admin` chỉ cần điều kiện này; vai trò khác `admin`/`student` hoặc không có hồ sơ → từ chối. Thêm: phiên chưa quá `not_after` (`not_after` để trống = không có hạn cố định). Supabase không xóa dòng phiên hết hạn nên phải tự kiểm tra (V1).
  2. `role = 'student'`: bắt buộc có hồ sơ `students` đang hoạt động, có `student_credentials`, **và** phiên phải có dòng `login_events` (success, đúng `session_id`) ghi **sau** `pin_updated_at`, tức là do `student-login` cấp với PIN hiện hành. Tài khoản `student` chưa có hồ sơ `students` (ví dụ tài khoản giáo viên **trước khi** được cấp quyền admin) → từ chối; `get_my_access()` trả rỗng. Gia hạn phiên giữ nguyên `session_id` nên phiên cũ không "sống lại". Phiên tạo bằng đường khác (ví dụ học sinh tự đặt mật khẩu Auth rồi đăng nhập thẳng) không có dòng này → bị từ chối.
- **Giới hạn đã biết (V1, V4):** thời hạn tối đa / thời gian không hoạt động của phiên (chỉ có ở gói Pro) và refresh token bị Supabase thu hồi do phát hiện dùng lại **không** xóa dòng phiên, và SQL không đọc được các cấu hình đó. Khi ấy access token đang có vẫn dùng được tới khi hết hạn (tối đa ~1 giờ) nhưng không gia hạn được. Chấp nhận.
- **Cấp lại PIN** (`set_student_pin`, một giao dịch): khóa dòng `student_credentials`, đặt `pin_updated_at = clock_timestamp()` → muộn hơn mọi dòng `login_events` đã ghi → mọi phiên cũ bị từ chối ngay. **Không ghi** vào bảng của Supabase Auth. Hai mốc thời gian đều do database ghi dưới cùng khóa dòng, không phụ thuộc đồng hồ của Supabase Auth.
- **Tạm ngưng:** `students.status = 'disabled'` → `has_live_session()` sai ngay → mọi token cũ không đọc được gì, kể cả `profiles` và `get_my_access()` của chính mình. GĐ1B thêm chặn trong Auth bằng API chính thức. Mở lại = cấp PIN mới.
- **Đăng nhập trùng lúc cấp PIN:** `verify_student_pin` (FOR UPDATE), `set_student_pin` (FOR UPDATE), `confirm_student_session` (FOR SHARE) cùng khóa một dòng `student_credentials`. Bước 7 ở mục 5.2 bảo đảm phiên tạo bằng PIN cũ không bao giờ được ghi nhận hay trả về trình duyệt.
- **Khóa tạm do sai PIN 5 lần:** cố ý **không** xóa phiên đang mở (lượt sai thường do người khác dò PIN).
- **Quy ước cho các giai đoạn sau:** mọi quy tắc RLS / Storage mới phải dùng `is_admin()` hoặc `is_active_student()` (hoặc hàm xây trên chúng), không chỉ so `auth.uid()`.

### 5.8. Kiểm chứng trước khi xây giao diện (bắt buộc, đầu GĐ1A)

Cơ chế ở mục 5.2 là thiết kế dựa trên chức năng có sẵn của Supabase, nhưng **chưa được thử trên project thật**. Vì vậy phải kiểm chứng trước tiên.

**Cách làm:**
- Chỉ dùng một trang thử nghiệm tối giản chạy **trên máy** (`npm run dev`).
- Trang này **không** đưa lên GitHub, **không** phải giao diện đăng nhập thật.
- Dùng 1 tài khoản admin + 2 học sinh thử nghiệm trên project dev.
- **Thứ tự bắt buộc:** KV3 (giáo viên **trước khi** có quyền admin) và KV1 (giữ nguyên phiên khi được cấp quyền) phải chạy **sau khi chạy migration nhưng trước khi chạy lệnh SQL cấp quyền admin**: giáo viên đăng nhập trên trang thử, kiểm KV3, rồi mới chạy lệnh cấp quyền và kiểm KV1 trên **cùng phiên đó**.
- K12 (cấp lại PIN / tạm ngưng) chạy ở mức database bằng `npx supabase db query` (mỗi kịch bản trong một giao dịch, giả lập vai trò `authenticated` với JWT của từng phiên thử), vì nút "Cấp lại PIN" trên giao diện thuộc GĐ1B. Ở GĐ1B chạy lại K12 qua Edge Function `admin-students`, thêm trường hợp học sinh gọi hàm này → 403.
- Sau khi chạy migration: chạy `npx supabase db advisors` (cảnh báo bảo mật của Supabase) và báo kết quả.
- **Xác minh chủ sở hữu (V2, chưa xác minh):** CLI chạy migration bằng một vai trò đăng nhập tạm, nên **chưa biết chắc** chủ sở hữu thật của hàm và bảng. Ngay sau khi chạy migration, chạy truy vấn **chỉ đọc** (`npx supabase db query --remote --read-only` hoặc SQL Editor):
  - hàm: `select p.proname, pg_get_userbyid(p.proowner) as owner, p.prosecdef, p.proconfig, p.proacl from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1;`
  - bảng: `select c.relname, pg_get_userbyid(c.relowner) as owner, c.relrowsecurity, c.relforcerowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' order by 1;`
  - vai trò chủ sở hữu: `select rolname, rolsuper, rolbypassrls from pg_roles where rolname = '<owner ở trên>';`
  - quyền đọc phiên của chủ sở hữu: `select has_table_privilege('<owner ở trên>', 'auth.sessions', 'SELECT');`
  - cột `not_after` có trên project không: `select column_name, data_type, is_nullable from information_schema.columns where table_schema = 'auth' and table_name = 'sessions' and column_name = 'not_after';` (chạy được **trước** migration; chưa chạy)
  - Đạt khi: hàm và 5 bảng **cùng một** chủ sở hữu (dự kiến `postgres`); `prosecdef = true` và `proconfig` có `search_path=""` ở các hàm SECURITY DEFINER; `relforcerowsecurity = false`; chủ sở hữu có quyền đọc `auth.sessions`; quyền EXECUTE đúng như migration. Không đạt thì **dừng**, báo cáo trước khi sửa.

| # | Kiểm tra | Đạt khi |
|---|---|---|
| K1 | Tạo học sinh thử qua `admin-students` (admin đã đăng nhập) | Có user Auth + `profiles` + `students` + `student_credentials`; PIN trả về một lần |
| K2 | Đăng nhập mã + PIN đúng qua `student-login` → `setSession` | Nhận phiên Supabase hợp lệ; `getUser()` đúng học sinh; `get_my_access()` trả `student` |
| K3 | **Tải lại trang** | Phiên vẫn còn, không phải đăng nhập lại |
| K4 | **Truy cập dữ liệu được bảo vệ** (`get_my_access()`, đọc `profiles`) | Đọc được của mình; không đọc được `profiles`, `students`, `classes` của người khác |
| K5 | Gia hạn phiên (làm mới token) | Phiên mới hợp lệ, vẫn đúng học sinh |
| K6 | **Đăng xuất**, rồi tải lại trang | Không còn phiên; truy cập dữ liệu bị từ chối; refresh token cũ không dùng lại được; dòng `auth.sessions` của phiên đó không còn (kiểm tra bằng truy vấn chỉ đọc) |
| K6b | **Dùng lại access token cũ** (đã sao lưu trước khi đăng xuất / trước khi cấp lại PIN) để gọi `get_my_access()` và đọc `profiles` | Không trả về dữ liệu nào. Đồng thời kiểm tra học sinh khác vẫn đăng nhập bình thường |
| K7 | **Đăng nhập lại** sau khi đăng xuất | Thành công |
| K8 | PIN sai 5 lần | Tài khoản bị khóa 15 phút; PIN đúng cũng bị từ chối trong thời gian khóa; tài khoản khác vẫn đăng nhập được. Trình duyệt **chỉ** nhận thông báo chung (P5): không có số lần còn lại, không có giờ hết khóa |
| K9 | Gọi thẳng Supabase Auth bằng email nội bộ + PIN | Thất bại |
| K9b | Học sinh dùng phiên hợp lệ **tự đặt mật khẩu Auth** (`updateUser`), rồi đăng nhập thẳng vào Supabase Auth bằng mật khẩu đó | Đăng nhập Auth có thể thành công, nhưng phiên đó **không đọc được dữ liệu nào** (không do `student-login` cấp). Nếu Supabase chặn đổi mật khẩu thì cũng đạt |
| K10 | Email nội bộ `…@hocsinh.s97physics.internal` | Supabase chấp nhận khi tạo user, không gửi email nào |
| K11 | **Nhiều học sinh đăng nhập đồng thời từ cùng một IP** (40 lượt / 1 phút; 80 lượt / 2 phút; xen lượt sai PIN) | Ghi nhận số lượt thành công/bị chặn và tầng nào chặn. Học sinh nhập đúng không bị ảnh hưởng bởi lượt sai của bạn khác. **Không chỉnh Rate Limits trước khi có kết quả này** |
| K12a | **Cấp lại PIN thành công** cho học sinh A (đang có phiên) | Access token cũ của A: `get_my_access()` rỗng, đọc `profiles` rỗng. Refresh token cũ của A: đổi được token mới nhưng token mới vẫn bị từ chối (cùng `session_id` cũ). PIN cũ sai, PIN mới đúng. **Học sinh B và giáo viên vẫn đọc dữ liệu bình thường** |
| K12b | **Cấp lại PIN thất bại** (PIN sai định dạng, ví dụ `123`; migration yêu cầu đúng 8 chữ số) | Báo lỗi; **không có gì thay đổi**: PIN cũ vẫn đúng, phiên của A vẫn đọc được dữ liệu (chứng minh hoàn tác toàn bộ) |
| K12c | Cấp lại PIN cho mã **không phải học sinh** (id tài khoản giáo viên, id ngẫu nhiên) | Báo lỗi "Không phải tài khoản học sinh"; phiên giáo viên không bị ảnh hưởng |
| K12d | **Học sinh** hoặc người **chưa đăng nhập** gọi thẳng `set_student_pin` / `confirm_student_session` / `verify_student_pin` / `next_student_code` qua API | Bị từ chối (không có quyền EXECUTE) |
| K12e | **Tạm ngưng** học sinh A (`status = disabled`) | Token cũ của A không đọc được gì, kể cả `get_my_access()` và `profiles` của mình; PIN đúng vẫn không đăng nhập được; B và giáo viên không bị ảnh hưởng |
| K13a | **PIN cũ đúng, rồi cấp PIN mới trước bước 7** (mô phỏng bằng `db query`: `verify_student_pin` lấy `pin_version` → `set_student_pin` → `confirm_student_session`) | `confirm_student_session` trả sai, không ghi `login_events`; phiên vừa tạo bị đăng xuất; trình duyệt **không** nhận token; dù có token cũng không đọc được dữ liệu |
| K13b | **Cấp PIN mới ngay sau khi đăng nhập xong** bằng PIN cũ | Token vừa nhận bị từ chối ngay (dòng `login_events` ghi trước `pin_updated_at`) |
| K13c | Cấp PIN đúng lúc `verify_student_pin` đang chạy (hai lệnh song song) | Một trong hai phải đợi; không bao giờ có phiên hợp lệ bằng PIN cũ |
| K13d | Sau khi cấp PIN mới: đăng nhập PIN mới trên **2 máy** | Cả hai phiên hợp lệ |
| KV1 | **Admin** có phiên hợp lệ (sau khi chạy SQL cấp quyền, giữ nguyên phiên đang mở) | `has_live_session()`, `is_admin()` đúng; `get_my_access()` trả `admin`; không cần đăng nhập lại |
| KV2 | **Học sinh** active, phiên do `student-login` cấp sau lần cấp PIN | `has_live_session()` đúng; `get_my_access()` trả `student` |
| KV3 | Tài khoản `role = 'student'` **không có** hồ sơ `students`: dùng chính tài khoản giáo viên **trước khi** cấp quyền admin (không xóa dữ liệu nào). Học sinh **disabled**: như K12e | `has_live_session()` sai; `get_my_access()` rỗng; đọc `profiles` rỗng |
| KV4 | Học sinh dùng phiên tạo **trước** lần cấp PIN mới | Bị từ chối (như K12a, K13b) |
| KV5 | Phiên đã đăng xuất (admin và học sinh) hoặc JWT không có `session_id` hợp lệ. Riêng phiên có `not_after` đã qua: **chỉ kiểm bằng suy luận SQL**, không mô phỏng, vì mô phỏng phải ghi vào `auth.sessions` (trái nguyên tắc không ghi vào bảng của Supabase Auth) | Bị từ chối (như K6b) |

Hồi quy liên quan trực tiếp: K4 (đọc `profiles` không lỗi vòng lặp RLS), K9b, K12a, K12e, K13b.

Ba điều bắt buộc phải chứng minh được:
1. `student-login` cấp được **phiên Supabase Auth hợp lệ** (K2).
2. Phiên **còn nguyên khi tải lại trang** (K3).
3. **Đăng xuất thu hồi phiên** (K6).

**Nếu không đạt**, hoặc cơ chế cấp phiếu đăng nhập nội bộ **không có cách triển khai rõ ràng** bằng chức năng có sẵn của Supabase:
- **Dừng lại.** Không xây giao diện, không tự đổi kiến trúc xác thực, **không tự triển khai giải pháp phức tạp hơn**.
- Báo cáo nguyên nhân và các phương án thay thế để giáo viên chọn. Ví dụ:
  - (a) Dùng PIN làm mật khẩu Auth, chỉ có giới hạn IP của Supabase, **không** có khóa theo tài khoản.
  - (b) Edge Function đăng nhập phía server rồi trả phiên về trình duyệt.
  - (c) Phương án khác nếu tìm được.

Giáo viên quyết định trước khi làm tiếp.

---

## 6. Phân quyền Admin / Student và RLS

### 6.1. Nguồn vai trò

| Nguồn | Tin được? | Dùng để |
|---|---|---|
| `profiles.role` | ✅ Người dùng không có quyền sửa bảng này | **Mọi quyết định phân quyền** |
| `user_metadata` | ❌ Người dùng tự sửa được | Không dùng |
| Trạng thái trong trình duyệt | ❌ | Chỉ để chọn giao diện |

Trigger tạo `profiles` luôn gán `student`. Chỉ có một cách tạo admin: lệnh SQL của chủ project.

### 6.2. Sơ đồ

```mermaid
flowchart TD
  L[/login] -->|Học sinh: mã + PIN| SL[Edge Function student-login<br/>đếm sai, khóa tạm]
  L -->|Giáo viên: email + mật khẩu| AU[Supabase Auth]
  SL -->|PIN đúng| AU
  AU --> R["RPC get_my_access()<br/>đọc profiles.role, students.status"]
  R -->|admin| A[/admin]
  R -->|student, đang hoạt động| S[/student]
  R -->|khác| X[Đăng xuất + báo lỗi]
  S -.->|gõ tay /admin| F[/forbidden]
  S -.->|gọi API trực tiếp| DB[(RLS + RPC từ chối)]
```

**Ba lớp bảo vệ:**
1. **Giao diện:** `RequireRole` chuyển hướng. Chỉ để điều hướng, không phải bảo mật.
2. **Database:** RLS + kiểm tra trong mọi RPC. Đây là **lớp bảo mật thật**.
3. **Edge Function:** tự kiểm tra admin.

### 6.3. Hàm hỗ trợ (SECURITY DEFINER)

| Hàm | Trả lời |
|---|---|
| `is_admin()` | Người đang đăng nhập có `role = 'admin'`? |
| `is_active_student()` | Là học sinh và `status = 'active'`? |
| `my_grade()` | Khối của học sinh (từ lớp) |
| `can_access_course(course_id)` | Học sinh đang hoạt động **và** (khóa đúng khối **hoặc** có dòng `enrollments`) (GĐ2) |
| `can_view_review(attempt_id)` | Được xem đáp án/lời giải của lượt này chưa? (mục 8.6, GĐ3) |
| `get_my_access()` | Vai trò, trạng thái, họ tên, mã học sinh: để giao diện điều hướng |

Khóa tài khoản có hiệu lực **ngay**: mọi quy tắc RLS và RPC đều đi qua `has_live_session()` (trực tiếp hoặc qua `is_admin()`, `is_active_student()`), hàm này kiểm tra trạng thái tài khoản học sinh.

### 6.4. Ma trận RLS

Ký hiệu: **R** đọc · **CRUD** toàn quyền · **—** từ chối · **RPC** chỉ qua hàm server.

| Bảng | Khách | Student | Admin |
|---|---|---|---|
| profiles | — | R của mình | R tất cả |
| classes | — | — (lớp mình qua `get_my_access()`) | CRUD |
| students | — | — (của mình qua `get_my_access()`) | R · tạo/sửa/khóa/xóa qua Edge Function |
| student_credentials | — | — | — (chỉ Edge Function) |
| login_events | — | — | R |
| courses | R đã công khai | R đã công khai | CRUD |
| enrollments | — | R của mình | CRUD |
| lessons, lesson_resources | — | R nếu đã công khai và `can_access_course` | CRUD |
| lesson_progress | — | R của mình · ghi qua RPC | R |
| notifications | R đã đăng | R đã đăng | CRUD |
| questions, question_items | — | — (nhận qua RPC khi làm bài) | CRUD |
| question_keys | — | — **không bao giờ** | CRUD |
| assessments | — | R nếu đã công khai và `can_access_course` | CRUD |
| assessment_questions | — | — | CRUD |
| attempts | — | R của mình (tổng điểm, số câu đúng/sai/trống) · ghi qua RPC | R · xóa lượt (cho làm lại) |
| attempt_answers | — | **—** (chỉ qua RPC; kết quả từng câu chỉ trả về khi được phép xem, mục 8.6) | R |
| learning_sessions | — | ghi qua RPC | R |
| Storage `lesson-files` | — | R nếu `can_access_course` (link tạm thời) | CRUD |
| Storage `question-media/…/stem/` | — | R nếu có lượt làm bài chứa câu đó | CRUD |
| Storage `question-media/…/solution/` | — | R chỉ khi `can_view_review` cho lượt chứa câu đó | CRUD |

**Hai điểm then chốt:**
- Học sinh **không có quyền INSERT/UPDATE/DELETE trực tiếp** trên bảng nào.
- Học sinh **không đọc trực tiếp** bảng câu hỏi nào. Đề chỉ đến qua RPC lúc làm bài; đáp án chỉ đến sau khi nộp.

Ví dụ rút gọn (bản thật trong migration có thêm `and public.has_live_session()`):

```sql
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
                 where id = (select auth.uid()) and role = 'admin');
$$;

alter table public.question_keys enable row level security;
create policy "admin only" on public.question_keys for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

alter table public.student_credentials enable row level security;
-- không tạo policy nào → chỉ Edge Function (service_role) truy cập được

revoke insert, update, delete on public.profiles from authenticated, anon;
```

---

## 7. Ba dạng câu hỏi

### 7.1. Quy định (chính thức, giáo viên chốt 2026-12-17)

| | Dạng 1: Một đáp án (MCQ) | Dạng 2: Đúng/Sai | Dạng 3: Trả lời ngắn |
|---|---|---|---|
| `type` | `single_choice` | `true_false` | `short_answer` |
| Các ý | Nhiều phương án: 2–6, mặc định 4 (A, B, C, D) | **Đúng 4 phát biểu a, b, c, d**. Không thêm, không bớt | Không có, chỉ ô nhập |
| Học sinh | Chọn **một** phương án | Chọn Đúng / Sai cho **từng** phát biểu | Gõ một số thông thường (mục 8.3) |
| Đáp án (ẩn) | **Một** phương án đúng | Đ/S của 4 phát biểu | Đáp án chuẩn **tối đa 4 ký tự** + sai số cho phép (tùy chọn). Câu trả lời học sinh **tối đa 12 ký tự** |
| Lời giải (ẩn) | Lời giải chung + hình | Lời giải chung + hình + lời giải từng phát biểu | Lời giải chung + hình |
| Chấm (ở server, sau khi nộp) | Đúng được P / sai 0 | Theo **số phát biểu đúng trong 4**: 0 / 0,1P / 0,25P / 0,5P / P (tỷ lệ cố định theo Bộ GD&ĐT, mục 8.2) | Đúng được P / sai 0 (mục 8.3) |

**Website chỉ có đúng 3 dạng này.** Không bổ sung dạng nào khác, **không có tự luận**.

- Dạng 2 theo cấu trúc đề thi tốt nghiệp THPT: **luôn** 4 phát biểu; **không** có số phát biểu linh hoạt, **không** chia đều điểm, **không** thang điểm tự đặt; không có tùy chọn chế độ chấm.
- Dạng 3 theo định dạng trả lời ngắn của đề thi tốt nghiệp THPT: **không** ký hiệu khoa học (giáo viên lẫn học sinh), **không** chuỗi số dài không giới hạn.
- Giáo viên tạo, sửa câu hỏi, phương án/phát biểu, đáp án và lời giải (giới hạn khi đã có bài nộp: mục 7.2).

Cả ba dạng: nội dung câu hỏi, phương án và phát biểu có thể chứa **văn bản, hình ảnh, công thức Toán/Vật lí bằng LaTeX** (hiển thị bằng KaTeX). Đều có đáp án chuẩn, lời giải chi tiết (văn bản + LaTeX + hình tùy chọn), được chấm điểm và lưu kết quả.

### 7.2. Bảng dữ liệu

**`questions`** (đề bài: phần chung)

| Cột | Ghi chú |
|---|---|
| id | |
| course_id | Thuộc khóa học |
| lesson_id | Tùy chọn: gắn với bài học |
| type | `single_choice` \| `true_false` \| `short_answer` |
| stem | Nội dung, có LaTeX |
| image_path | Hình minh họa, tùy chọn |
| default_points | Điểm mặc định khi đưa câu vào đề (`numeric`, `CHECK default_points > 0`) |
| created_at, updated_at | |

**`question_items`** (đề bài: phương án / phát biểu)

| Cột | Ghi chú |
|---|---|
| id | |
| question_id | FK, xóa theo câu hỏi |
| position | 1, 2, 3, 4… → hiển thị A, B, C, D (dạng 1) hoặc a, b, c, d (dạng 2) |
| content | Có LaTeX |
| image_path | Tùy chọn |

- UNIQUE `(question_id, position)`.
- Trigger kiểm tra: dạng 1 có 2–6 ý; dạng 2 có **đúng 4** ý (position 1–4); dạng 3 không có ý.
- **Không có cột nào chứa đáp án.**

**`question_keys`** (đáp án + lời giải: **chỉ admin và hàm chấm điểm đọc được**)

| Cột | Dạng | Ghi chú |
|---|---|---|
| question_id | | PK, FK → `questions` |
| correct_position | 1 | Vị trí phương án đúng (1–6) |
| tf_answers | 2 | Mảng **đúng 4** giá trị Đ/S cho a, b, c, d, VD `{true,false,true,true}` (`CHECK` độ dài = 4) |
| tf_explanations | 2 | Mảng 4 lời giải cho a, b, c, d |
| correct_raw | 3 | Đáp án chuẩn **đúng như giáo viên nhập** (`text`), VD `-1,5`, `9.8`, `12`. `CHECK`: **tối đa 4 ký tự** (tính cả dấu `-` và dấu `,`/`.`) và đúng mẫu số thông thường (mục 8.3) |
| correct_value | 3 | Giá trị số của `correct_raw` (`numeric`), **cột sinh tự động**: `generated always as (replace(correct_raw, ',', '.')::numeric) stored`. Không ai ghi trực tiếp; luôn khớp `correct_raw`; dùng để chấm |
| tolerance | 3 | Sai số tuyệt đối cho phép (`numeric`, `not null default 0`, `CHECK tolerance >= 0`). 0 = phải đúng chính xác. Giáo viên nhập dạng số thông thường không dấu trừ (`,` hoặc `.`, không ký hiệu khoa học); giao diện chuẩn hóa `,` → `.` rồi gửi dạng chuỗi |
| solution | tất cả | Lời giải chi tiết, LaTeX |
| solution_image_path | tất cả | Hình lời giải, tùy chọn. Lưu trong vùng **riêng tư** `question-media/<id>/solution/` |
| updated_at | | |

Trigger kiểm tra đủ trường theo từng dạng; dạng 2: `tf_answers`, `tf_explanations` đúng 4 phần tử; dạng 3: `correct_raw` hợp lệ. Kiểm tra này nằm ở **database**, nên dù giao diện có lỗi cũng không lưu được đáp án sai quy định.

**Sửa câu đã có học sinh nộp bài:** không cho đổi đáp án và các ý, để kết quả cũ không sai lệch. Vẫn sửa được nội dung, lời giải. Muốn đổi đáp án thì tạo câu mới.

### 7.3. Bảo mật đáp án

- Đề bài (`questions`, `question_items`) và đáp án (`question_keys`) nằm ở **bảng khác nhau**.
- Học sinh không đọc trực tiếp bảng nào trong ba bảng này.
- `start_attempt` chỉ trả về nội dung đề và các ý, **không** kèm đáp án, sai số, lời giải hay quy tắc chấm. Giao diện học sinh chỉ kiểm tra **định dạng** câu trả lời; mọi việc chấm điểm làm ở server (`submit_attempt`), trình duyệt không bao giờ biết đáp án trước thời điểm được xem (mục 8.6).
- `get_attempt_review` trả về đáp án và lời giải **chỉ khi** được phép xem (mục 8.6).
- **Hình ảnh:** bucket **riêng tư** `question-media`, mỗi câu một thư mục:

| Đường dẫn | Chứa | Học sinh xem được khi |
|---|---|---|
| `<question_id>/stem/…` | Hình đề bài, phương án, phát biểu | Có lượt làm bài (đang làm hoặc đã nộp) chứa câu này |
| `<question_id>/solution/…` | Hình lời giải, đáp án | `can_view_review` đúng cho lượt chứa câu này |

  - Chính sách Storage kiểm tra quyền trước khi cấp **link tạm thời** (hết hạn sau 1 giờ).
  - **Không có đường dẫn công khai** cho hình câu hỏi.

### 7.4. Quyết định đã xác nhận (giáo viên, 2026-12-17)

| # | Nội dung | Quyết định |
|---|---|---|
| C1 | Bảng điểm Đúng/Sai | **Đã xác nhận** theo nguồn chính thức của Bộ GD&ĐT (giáo viên đối chiếu): 0 / 1 / 2 / 3 / 4 ý đúng → 0 / 0,1 / 0,25 / 0,5 / 1 điểm (mục 8.2) |
| C2 | Điểm tối đa câu Đúng/Sai trong đề | **Phương án (b):** giáo viên đặt điểm tối đa P cho từng câu; điểm thực tế = P × tỷ lệ cố định của Bộ (0 / 0,1 / 0,25 / 0,5 / 1). Giáo viên **không** sửa được tỷ lệ. P = 1 thì đúng bảng điểm gốc |
| C3 | Độ dài câu trả lời ngắn | Đáp án chuẩn giáo viên nhập: **tối đa 4 ký tự**. Câu trả lời học sinh: **tối đa 12 ký tự**. Cả hai: chỉ số nguyên hoặc thập phân, có thể âm, dấu `,` hoặc `.`; không ký hiệu khoa học, phân số, chữ. Máy chủ kiểm tra lại định dạng và so sánh bằng `numeric` |

---

## 8. Làm bài và chấm điểm

### 8.1. Đề và lượt làm bài

**`assessments`**

| Cột | Ghi chú |
|---|---|
| course_id | |
| lesson_id | Có giá trị khi là bài luyện tập cuối bài (mỗi bài học tối đa 1) |
| kind | `practice` \| `test` |
| title, description | |
| time_limit_minutes | Trống = không giới hạn |
| pass_score | Điểm đạt; trống = chỉ cần nộp là hoàn thành |
| max_attempts | Trống = không giới hạn |
| status | `draft` \| `published` \| `closed` |
| created_at, updated_at | |

- Số câu hỏi và điểm tối đa được **tính** từ `assessment_questions`, không lưu trùng.
- Mọi bài luyện tập cuối bài đều **bắt buộc**.

**`assessment_questions`**: `assessment_id`, `question_id`, `position`, `points`.

- `points` là **điểm tối đa P** của câu trong đề này (`numeric`, `CHECK points > 0`); mặc định lấy từ `questions.default_points`, giáo viên sửa được theo từng đề. Áp dụng cho cả 3 dạng; với Đúng/Sai đây chính là P ở mục 8.2.

**`attempts`**

| Cột | Ghi chú |
|---|---|
| assessment_id, student_id, attempt_no | UNIQUE |
| status | `in_progress` \| `submitted` |
| started_at, deadline_at, submitted_at | `deadline_at` do server tính |
| score, max_score | |
| correct_count, partial_count, wrong_count, blank_count | |
| passed | |

Mỗi học sinh tối đa **một** lượt `in_progress` cho mỗi đề.

**`attempt_answers`** (mỗi câu trong lượt một dòng, tạo sẵn lúc bắt đầu)

| Cột | Dạng | Ghi chú |
|---|---|---|
| attempt_id, question_id | | PK |
| position | | Thứ tự câu trong lượt |
| points | | **Điểm tối đa P** của câu (`numeric`, `not null`, `CHECK points > 0`), **chụp lại** từ `assessment_questions.points` lúc bắt đầu lượt; không đổi sau đó, kể cả khi giáo viên sửa đề |
| selected_position | 1 | Phương án học sinh chọn. `NULL` = chưa trả lời |
| tf_answers | 2 | Mảng **4** lựa chọn Đ/S, lưu **riêng từng phát biểu** a, b, c, d. Tạo sẵn `{NULL,NULL,NULL,NULL}`; phần tử `NULL` = phát biểu đó chưa trả lời. `CHECK tf_answers is null or cardinality(tf_answers) = 4` |
| tf_results | 2 | Mảng **4** kết quả đúng/sai **từng phát biểu** (ghi khi chấm; phát biểu bỏ trống → `false`) |
| answer_raw | 3 | Câu trả lời đã bỏ khoảng trắng đầu/cuối. `NULL` = chưa trả lời (gửi chuỗi rỗng = xóa câu trả lời → lưu `NULL`). `CHECK answer_raw is null or (char_length(answer_raw) <= 12 and answer_raw ~ '^-?[0-9]+([.,][0-9]+)?$')`: cho phép trống, nhưng đã có nội dung thì phải đúng mẫu và ≤ 12 ký tự |
| answer_value | 3 | **Cột sinh tự động**, cùng biểu thức với `correct_value`: `generated always as (replace(answer_raw, ',', '.')::numeric) stored`. `answer_raw` là `NULL` thì cột này cũng `NULL` |
| result | | `correct` \| `partial` \| `wrong` \| `blank`; `NULL` khi chưa chấm |
| awarded_points | | **Điểm thực tế** sau khi chấm (`numeric`), lưu chính xác, không làm tròn. `NULL` khi chưa chấm. `CHECK awarded_points is null or (awarded_points >= 0 and awarded_points <= points)` |

`points` (điểm tối đa) và `awarded_points` (điểm đạt) là **hai cột riêng, hai mục đích riêng**; không cột nào dùng thay cho cột kia. Khi chấm xong: `attempts.score = sum(awarded_points)`, `attempts.max_score = sum(points)` của lượt đó.

**Trả lời trống (cả 3 dạng):** lưu bằng `NULL`, `CHECK` luôn cho qua `NULL`. Khi chấm, câu trống **không bao giờ** được tính đúng: hàm chấm xét trường hợp trống **trước** khi so sánh, cho `result = 'blank'`, `awarded_points = 0`. Không dựa vào phép so sánh với `NULL` (trong SQL, so sánh với `NULL` cho kết quả "không xác định", dễ xử lý nhầm).
| answered_at | | |

### 8.2. Chấm dạng 2: Đúng/Sai (theo cách tính điểm chính thức của Bộ GD&ĐT)

**Quy tắc:**
1. Mỗi câu có đúng 4 phát biểu a, b, c, d. Câu trả lời của học sinh lưu **riêng cho từng phát biểu** (`attempt_answers.tf_answers`).
2. Một phát biểu tính là **đúng** khi học sinh chọn trùng đáp án. Phát biểu bỏ trống **không** được tính là đúng.
3. Điểm câu = điểm tra theo **số phát biểu đúng (0–4)** trong **bảng điểm chính thức của Bộ GD&ĐT**. Không chia đều, không thang tự đặt, không tùy chọn.

**Bảng điểm chính thức (đã xác nhận, C1).** Nguồn: **Cục Quản lý chất lượng – Bộ GD&ĐT, "Cấu trúc định dạng đề thi tốt nghiệp THPT từ năm 2025"** và tài liệu hướng dẫn chính thức của Bộ GD&ĐT kèm theo (giáo viên đã đối chiếu, 2026-12-17). Câu tối đa 1 điểm:

| Số phát biểu đúng | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Điểm (câu 1 điểm) | 0 | 0,1 | 0,25 | 0,5 | 1 |
| **Tỷ lệ cố định** | 0 | 0,1 | 0,25 | 0,5 | 1 |
| Điểm khi câu có điểm tối đa P (C2) | 0 | 0,1P | 0,25P | 0,5P | P |

Phân biệt nguồn: đây là **tài liệu chuyên môn về cấu trúc, định dạng đề thi** do Cục Quản lý chất lượng công bố, **không phải văn bản quy phạm pháp luật** (như Thông tư ban hành Quy chế thi tốt nghiệp THPT). Dự án áp dụng bảng điểm theo tài liệu này; nếu Bộ công bố định dạng mới thì giáo viên quyết định cập nhật.

**Thiết kế logic chấm:**
- Tỷ lệ `{0, 0.1, 0.25, 0.5, 1}` là **một** hằng số duy nhất nằm trong hàm chấm ở server (`submit_attempt`); **không** lưu trong bảng hay cột nào, giáo viên và học sinh không sửa được, không có tùy chọn theo câu.
- `submit_attempt`: với mỗi câu dạng 2, so từng phần tử i = 1..4: phát biểu i đúng ⇔ `tf_answers[i] is not null and tf_answers[i] = question_keys.tf_answers[i]` (bỏ trống luôn là sai) → ghi `tf_results` (4 kết quả đúng/sai **từng phát biểu**) → đếm số đúng k → `awarded_points = attempt_answers.points × tỷ_lệ[k]` (tính bằng `numeric`, chính xác, không làm tròn; VD P = 0,25, đúng 1 ý → 0,25 × 0,1 = 0,025). Các hằng số tỷ lệ viết dạng `numeric` (VD `0.1::numeric`), không dùng số thực.
- Kết quả câu: `correct` (đúng cả 4), `partial` (đúng 1–3), `wrong` (0 phát biểu đúng, có chọn), `blank` (không chọn phát biểu nào).
- Học sinh xem `tf_results` và lời giải từng phát biểu theo quy tắc mục 8.6.

### 8.3. Chấm dạng 3: Trả lời ngắn

**Mẫu số hợp lệ** (một quy tắc chung cho giáo viên, học sinh và server):
`dấu trừ (tùy chọn)` + `chữ số` + `(dấu , hoặc . + chữ số)` — tương đương biểu thức `^-?[0-9]+([.,][0-9]+)?$`, sau khi bỏ khoảng trắng đầu/cuối. **Không** nhận ký hiệu khoa học (`e`, `E`, `10^`), phân số, biểu thức, chữ, dấu phân cách hàng nghìn.

**Hai phần kiểm tra, cùng mẫu số trên:**

| | Đáp án chuẩn (giáo viên) | Câu trả lời (học sinh) |
|---|---|---|
| Độ dài | **Tối đa 4 ký tự**, tính cả dấu `-` và dấu `,`/`.` (VD `-1,5`, `0,25`, `1234`, `-12`) | **Tối đa 12 ký tự** (C3), tính cả dấu `-` và dấu `,`/`.`. Ô nhập không cho gõ quá 12 ký tự |
| Khi sai | Giao diện báo lỗi để giáo viên sửa, **không tự cắt chuỗi**. Database (`CHECK` trên `correct_raw`) cũng từ chối | Giao diện báo "Chỉ nhập số nguyên hoặc số thập phân, không dùng dạng 1,6e-19" ngay khi gõ, không cho lưu. `save_answer` ở server **kiểm tra lại** mẫu số và độ dài; database (`CHECK` trên `answer_raw`) từ chối lần cuối |
| Lưu | `correct_raw` (đã bỏ khoảng trắng đầu/cuối) + `correct_value` (`numeric`, cột sinh tự động) | `answer_raw` (đã bỏ khoảng trắng; `NULL` = chưa trả lời) + `answer_value` (`numeric`, cột sinh tự động) |

| Ví dụ | Đáp án chuẩn (giáo viên, ≤ 4) | Câu trả lời (học sinh, ≤ 12) |
|---|---|---|
| `12` · `-3` · `1,5` · `1.5` · `-0,5` · `0,25` | ✅ | ✅ |
| `-1,25` · `12,50` · `1,500` (5 ký tự) | ❌ Báo lỗi "tối đa 4 ký tự", không cắt | ✅ (`1,500` = 1,5) |
| `-123456,7890` (12 ký tự) | ❌ | ✅ |
| `1234567890123` (13 ký tự) | ❌ | ❌ Không gõ được ký tự thứ 13; server từ chối |
| `1,6e-19` · `1.6E-19` · `3e8` · `3.10^8` | ❌ Không nhận ký hiệu khoa học | ❌ |
| `1/2` · `1.000,5` · `2+3` · `abc` · `,5` · `-` | ❌ | ❌ |

**Quy trình xử lý ở server (bắt buộc đúng thứ tự):**

| Bước | Việc | Ở đâu |
|---|---|---|
| 1 | Bỏ khoảng trắng đầu/cuối; chuỗi rỗng → `NULL` (chưa trả lời) | `save_answer` (học sinh); giao diện + hàm lưu câu hỏi (giáo viên) |
| 2 | **Kiểm tra mẫu** `^-?[0-9]+([.,][0-9]+)?$` và độ dài (≤ 12 học sinh, ≤ 4 đáp án chuẩn). Sai thì **từ chối**, không lưu | `save_answer`; `CHECK` trên `answer_raw` / `correct_raw` chặn lần cuối |
| 3 | **Chuẩn hóa** dấu phẩy thành dấu chấm: `replace(chuỗi, ',', '.')` | Biểu thức của cột sinh tự động `answer_value` / `correct_value` |
| 4 | **Chuyển sang `numeric`**: `…::numeric` (chỉ sau bước 2 và 3) | Cùng biểu thức trên |
| 5 | **So sánh bằng `numeric`**: đúng ⇔ `abs(answer_value − correct_value) <= tolerance` | `submit_attempt` |

- **Không bao giờ** đưa thẳng chuỗi có dấu phẩy vào `::numeric`: PostgreSQL không hiểu dấu phẩy là dấu thập phân (`'1,5'::numeric` báo lỗi). Bước 3 luôn chạy trước bước 4, trong **cùng một biểu thức** cho cả đáp án chuẩn và câu trả lời, nên hai bên luôn được chuẩn hóa giống nhau.
- `numeric` là **số thập phân chính xác**, không có lỗi kiểu 0,1 + 0,2 ≠ 0,3. Giao diện **không** tự chấm bằng JavaScript.
- `tolerance` mặc định 0: phải đúng chính xác giá trị. VD đáp án `9,8` thì `9.8`, `9,80` đều đúng (cùng giá trị). Có sai số `0,05` thì chấp nhận 9,75 → 9,85.
- Giáo viên nhập **đáp án chuẩn** và (khi cần) **sai số** cho từng câu.
- Yêu cầu về cách ghi kết quả được ghi ngay trong đề, VD "làm tròn đến hàng phần trăm". Học sinh tự nhập giá trị phù hợp.
- **Không có:** làm tròn tự động, sai số phần trăm, ký hiệu khoa học, giới hạn khoảng giá trị.

### 8.4. Chấm dạng 1

Không chọn (`selected_position is null`) → `blank`, 0 điểm (xét trước). Chọn đúng `correct_position` → `correct`, được `P`; chọn sai → `wrong`, 0 điểm.

### 8.5. Các hàm làm bài (RPC)

| Hàm | Việc làm |
|---|---|
| `start_attempt(assessment_id)` | Kiểm tra: đề `published`, `can_access_course`, chưa vượt số lần, không có lượt dở. Tạo lượt, tính `deadline_at`, trả về đề **không có đáp án** |
| `get_attempt(attempt_id)` | Tải lại đề + câu đã trả lời (khi tải lại trang) |
| `save_answer(...)` | Lưu một câu; từ chối nếu lượt đã nộp hoặc đã quá `deadline_at` + 30 giây |
| `submit_attempt(attempt_id)` | Chấm, khóa lượt vĩnh viễn, cập nhật `lesson_progress` nếu là bài luyện tập |
| `get_attempt_review(attempt_id)` | Kết quả từng câu + đáp án + lời giải, **chỉ** khi `can_view_review` (mục 8.6) |

**Quy trình:**
1. Bắt đầu.
2. Đồng hồ đếm ngược theo giờ server.
3. Mỗi câu lưu ngay khi trả lời.
4. Bấm **Nộp bài** → hộp xác nhận ("Còn 3 câu chưa trả lời. Nộp bài?").
5. Chấm điểm.
6. Xem kết quả: điểm; câu đúng, sai, bỏ trống; đáp án đúng; lời giải từng câu.

Hết giờ thì giao diện tự nộp. Lượt quá hạn chưa nộp được chấm với các câu đã lưu khi mở lại.

**Không sửa sau khi nộp:** học sinh không có quyền UPDATE; `save_answer` từ chối lượt đã nộp.

### 8.6. Khi nào học sinh được xem đáp án (đã chốt)

| Loại bài | Ngay sau khi nộp | Đáp án, lời giải, đúng/sai từng câu |
|---|---|---|
| **Bài luyện tập** (`practice`) | Điểm + số câu đúng/sai/trống | **Ngay sau khi nộp** |
| **Đề kiểm tra** (`test`) | Điểm + số câu đúng/sai/trống | **Chỉ sau khi giáo viên đóng đề** (`status = 'closed'`). Trước đó giao diện hiện "Đáp án sẽ được công bố khi giáo viên đóng đề" |

`can_view_review(attempt_id)` = lượt **đã nộp** + **đúng chủ** + (`kind = 'practice'` **hoặc** đề đã `closed`).

Cơ chế đảm bảo đáp án **không đến trình duyệt trước thời điểm cho phép**:
- Học sinh không đọc trực tiếp được `question_keys` và `attempt_answers`.
- Kết quả từng câu, đáp án, lời giải chỉ trả về qua `get_attempt_review`, và hàm này kiểm tra `can_view_review` **ở server**.
- Hình lời giải dùng cùng điều kiện qua chính sách Storage.

---

## 9. Theo dõi học tập

**Dashboard admin chỉ gồm số liệu phục vụ quản lý thực tế:**

| Số liệu | Lấy từ |
|---|---|
| Học sinh đã học bài nào | `lesson_progress` |
| Thời gian học (theo ngày, theo học sinh) | `learning_sessions` |
| Bài luyện tập đã / chưa hoàn thành | `lesson_progress` + `assessments` |
| Điểm số | `attempts` |
| Số lần làm đề, lịch sử làm bài | `attempts` |
| Lịch sử đăng nhập | `login_events` |

Lọc theo lớp, học sinh, khóa học, khoảng thời gian. Xuất CSV.

**Nhắc giáo viên về bài luyện tập bắt buộc chưa hoàn thành** (GĐ3):
- Dashboard `/admin` có ô **"Cần nhắc nhở"**: danh sách học sinh chưa hoàn thành bài luyện tập của các bài học đã công khai.
- Menu admin có **số đếm** bên cạnh.
- Lọc theo lớp / khóa học / bài học.
- Danh sách được **tính trực tiếp** từ `lessons` + `assessments` + `lesson_progress` mỗi khi giáo viên mở trang. Không có bảng thông báo riêng, không thời gian thực, không gửi email.

**Cách đo thời gian học:**
- Heartbeat mỗi 60 giây, chỉ khi tab đang hiển thị **và** có thao tác trong 2 phút gần nhất (hoặc video đang phát).
- Server tự cộng tối đa 75 giây mỗi lần.
- Im lặng quá 5 phút thì đóng phiên; đăng xuất cũng đóng phiên.

---

## 10. File, hình ảnh, video

| Loại | Cách lưu | Quyền |
|---|---|---|
| Video | **Link nhúng** YouTube / Google Drive. Không upload | Theo cài đặt của nền tảng video |
| PDF bài học | Bucket **riêng tư** `lesson-files` | Admin; học sinh có `can_access_course` (link tạm thời 1 giờ) |
| Hình đề bài và lời giải | Bucket **riêng tư** `question-media` (`stem/`, `solution/`) | Xem mục 7.3; link tạm thời 1 giờ |
| Logo, ảnh trang chủ | Thư mục `public/` | Công khai |

**Cập nhật nội dung thuận tiện:** giáo viên làm mọi thứ trong `/admin`:
- Bài học, video, PDF, câu hỏi, hình, đề
- Kéo thả file để upload
- Ô nhập LaTeX có **xem trước** công thức ngay bên cạnh

Không cần đụng vào mã nguồn hay Supabase Dashboard.

Hạn mức gói miễn phí: Storage 1 GB, file tối đa 50 MB, database 500 MB.

---

## 11. Cấu trúc thư mục

```
Physics-Learning-Website/
├─ .github/workflows/deploy.yml
├─ docs/                          ARCHITECTURE.md, SUPABASE_SETUP.md
├─ PROJECT_STATUS.md
├─ public/
├─ supabase/
│  ├─ migrations/                 mỗi giai đoạn một vài file SQL
│  └─ functions/
│     ├─ student-login/           đăng nhập mã + PIN, đếm sai, khóa tạm
│     └─ admin-students/          tạo/khóa/xóa học sinh, cấp PIN
├─ src/
│  ├─ main.jsx · App.jsx
│  ├─ config/site.js              tên web, thông tin giáo viên
│  ├─ routes/                     AppRoutes.jsx, RequireRole.jsx
│  ├─ contexts/AuthContext.jsx
│  ├─ hooks/                      useHeartbeat, useCountdown…
│  ├─ services/                   mỗi file một nhóm, gọi thẳng supabase-js:
│  │                              supabase.js, auth.js, students.js, classes.js,
│  │                              courses.js, questions.js, assessments.js, progress.js
│  ├─ utils/                      parseShortAnswer.js, videoEmbed.js, csv.js
│  ├─ styles/                     tokens.css, global.css
│  ├─ components/
│  │  ├─ common/                  Button, Card, Modal, Table, MathText
│  │  ├─ layout/                  PublicLayout, StudentLayout, AdminLayout, ExamLayout
│  │  ├─ learning/                VideoEmbed, ResourceList, ProgressBar
│  │  └─ assessment/              SingleChoice, TrueFalse, ShortAnswer, QuestionNav, Timer
│  └─ pages/
│     ├─ Home/ · Login/ · Forbidden/ · NotFound/
│     ├─ Student/                 Dashboard, Course, Lesson, Results, Attempt, Review
│     └─ Admin/                   Dashboard, Students, Classes, Courses, Questions,
│                                 Assessments, Progress, Notifications
└─ .env.example
```

`services/` là các file phẳng: không có thêm lớp trung gian.

---

## 12. Biến môi trường

| Biến | Đặt ở đâu | Bí mật? |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env.local` + GitHub Variables | Không |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` + GitHub Variables | Không (được RLS bảo vệ) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase **tự cấp** cho Edge Function | **CÓ – không bao giờ chép ra** |
| `ALLOWED_ORIGIN` | Secrets của Edge Function | Không |
| Mật khẩu database, access token CLI | Chỉ trên máy giáo viên | **CÓ** |

Mọi biến `VITE_*` đều lộ ra trình duyệt, nên không đặt bí mật với tiền tố này.

**Phân biệt hai loại (bắt buộc):**

| Loại | Gồm | Được lưu ở | Tuyệt đối không |
|---|---|---|---|
| **Công khai** (frontend được dùng) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` (máy giáo viên, Git bỏ qua); GitHub → Settings → Secrets and variables → Actions → tab **Variables** | — |
| **Bí mật** (chỉ phía máy chủ) | Secret key / `service_role` key, mật khẩu database, access token CLI | Supabase tự cấp cho Edge Function; mật khẩu và token chỉ trên máy giáo viên | Không đặt trong `.env.local`, `.env.example`, mã nguồn, GitHub Variables **hay GitHub Secrets**, không gửi qua hội thoại. Website tĩnh trên GitHub Pages **không cần** khóa bí mật nào |
| Cấu hình máy chủ (không bí mật) | `ALLOWED_ORIGIN` | Supabase → Edge Functions → Secrets | Không đặt trong frontend |
