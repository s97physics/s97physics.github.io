import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Loading from '../components/common/Loading.jsx'
import PublicLayout from '../components/layout/PublicLayout.jsx'
import StudentLayout from '../components/layout/StudentLayout.jsx'
import Forbidden from '../pages/Forbidden/Forbidden.jsx'
import Grade from '../pages/Grade/Grade.jsx'
import Home from '../pages/Home/Home.jsx'
import Lectures from '../pages/Lectures/Lectures.jsx'
import Login from '../pages/Login/Login.jsx'
import NotFound from '../pages/NotFound/NotFound.jsx'
import Review from '../pages/Review/Review.jsx'
import StudentCourse from '../pages/Student/Course.jsx'
import StudentLesson from '../pages/Student/Lesson.jsx'
import StudentDashboard from '../pages/Student/Dashboard.jsx'
import RequireRole from './RequireRole.jsx'

// Khu quản trị tải riêng: học sinh không tải mã này về.
const AdminArea = lazy(() => import('../pages/Admin/AdminArea.jsx'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="courses/:grade" element={<Grade />} />
        <Route path="lectures/:grade?" element={<Lectures />} />
        <Route path="review/:grade?" element={<Review />} />
        <Route path="login" element={<Login />} />
        <Route path="forbidden" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="student"
        element={
          <RequireRole role="student">
            <StudentLayout />
          </RequireRole>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="courses/:grade" element={<StudentCourse />} />
        <Route path="lessons/:id" element={<StudentLesson />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="admin/*"
        element={
          <RequireRole role="admin">
            <Suspense fallback={<Loading />}>
              <AdminArea />
            </Suspense>
          </RequireRole>
        }
      />
    </Routes>
  )
}
