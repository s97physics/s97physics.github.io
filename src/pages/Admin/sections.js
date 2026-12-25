// Các mục quản trị theo ARCHITECTURE 3.1. Mục nào có trang thật thì khai báo trong AdminArea.jsx.
export const sections = [
  {
    path: 'students',
    icon: 'users',
    title: 'Học sinh',
    plan: 'Thêm học sinh, cấp lại PIN, khóa hoặc mở tài khoản, nhập và xuất danh sách.',
  },
  { path: 'classes', icon: 'board', title: 'Lớp', plan: 'Thêm, sửa, xóa lớp và xem học sinh theo lớp.' },
  {
    path: 'courses',
    icon: 'book',
    title: 'Khóa học',
    plan: 'Soạn bài học, gắn video và tài liệu, sắp xếp thứ tự, ẩn hoặc hiện bài.',
  },
  {
    path: 'questions',
    icon: 'question',
    title: 'Ngân hàng câu hỏi',
    plan: 'Soạn câu hỏi một đáp án, đúng/sai, trả lời ngắn; có công thức và hình.',
  },
  {
    path: 'assessments',
    icon: 'check',
    title: 'Luyện tập và đề kiểm tra',
    plan: 'Tạo bài luyện tập cuối bài và đề kiểm tra từ ngân hàng câu hỏi.',
  },
  {
    path: 'progress',
    icon: 'chart',
    title: 'Tiến độ và điểm',
    plan: 'Theo dõi bài đã học, thời gian học, điểm và lịch sử làm bài.',
  },
  {
    path: 'notifications',
    icon: 'bell',
    title: 'Thông báo',
    plan: 'Đăng thông báo ngắn lên trang chủ và trang học sinh.',
  },
]
