import GradeArt from './GradeArt.jsx'

// Đầu trang có màu và hình của khối.
export default function GradeHeader({ grade, title, children }) {
  return (
    <header className="grade-header" data-grade={grade}>
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <GradeArt grade={grade} />
    </header>
  )
}
