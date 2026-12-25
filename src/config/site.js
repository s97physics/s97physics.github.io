// Thông tin chung của website. Đây là nội dung CÔNG KHAI: không ghi thông tin riêng tư ở đây.
export const site = {
  name: 'S97 Physics',
  // \u00a0 là dấu cách không ngắt dòng, giữ các từ đi đôi liền nhau khi xuống dòng.
  tagline: 'Học Vật lí chủ\u00a0động, từng\u00a0bước vững\u00a0chắc',
  description:
    'Bài giảng, bài luyện tập và đề kiểm tra Vật lí 10, 11, 12. Đăng nhập bằng mã học sinh và PIN do giáo viên cấp.',
}

// Danh sách chủ đề là BẢN NHÁP theo chương trình GDPT 2018, chờ giáo viên duyệt.
export const grades = [
  {
    grade: 10,
    summary: 'Làm quen với chuyển động, lực và năng lượng.',
    topics: [
      'Động học',
      'Động lực học',
      'Năng lượng, công, công suất',
      'Động lượng',
      'Chuyển động tròn',
      'Biến dạng của vật rắn',
    ],
  },
  {
    grade: 11,
    summary: 'Tìm hiểu dao động, sóng, điện trường và mạch điện.',
    topics: ['Dao động', 'Sóng', 'Điện trường', 'Dòng điện, mạch điện'],
  },
  {
    grade: 12,
    summary: 'Khám phá nhiệt học, từ trường và vật lí hạt nhân.',
    topics: ['Vật lí nhiệt', 'Khí lí tưởng', 'Từ trường', 'Vật lí hạt nhân và phóng xạ'],
  },
]

// Trả về thông tin khối theo tham số trên địa chỉ ("10", "11", "12"); không hợp lệ thì undefined.
export function findGrade(value) {
  return grades.find((g) => String(g.grade) === value)
}
