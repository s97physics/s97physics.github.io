// Đổi thứ tự một dòng trong danh sách. onMove(-1) lên, onMove(1) xuống.
export default function MoveButtons({ name, index, count, busy, onMove }) {
  return (
    <>
      <button type="button" disabled={busy || index === 0} aria-label={`Đưa lên: ${name}`} onClick={() => onMove(-1)}>
        Lên
      </button>
      <button
        type="button"
        disabled={busy || index === count - 1}
        aria-label={`Đưa xuống: ${name}`}
        onClick={() => onMove(1)}
      >
        Xuống
      </button>
    </>
  )
}
