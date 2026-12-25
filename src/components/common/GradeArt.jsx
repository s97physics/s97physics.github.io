// Hình minh họa cho từng khối: 10 – quỹ đạo ném xiên, 11 – sóng hình sin, 12 – nguyên tử.
const wave = Array.from({ length: 61 }, (_, i) => {
  const x = 6 + i * 1.8
  return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(40 - 24 * Math.sin((i / 60) * 4 * Math.PI)).toFixed(1)}`
}).join('')

const ART = {
  10: (
    <>
      <path d="M8 70Q60 -46 112 70" strokeDasharray="1 9" />
      <circle cx="60" cy="12" r="8" fill="currentColor" stroke="none" />
    </>
  ),
  11: <path d={wave} />,
  12: (
    <>
      {[0, 60, 120].map((angle) => (
        <ellipse key={angle} cx="60" cy="40" rx="36" ry="13" transform={`rotate(${angle} 60 40)`} />
      ))}
      <circle cx="60" cy="40" r="6" fill="currentColor" stroke="none" />
    </>
  ),
}

export default function GradeArt({ grade }) {
  return (
    <svg
      viewBox="0 0 120 80"
      width="120"
      height="80"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ART[grade]}
    </svg>
  )
}
