// Thông báo sau một thao tác: { done } hoặc { error } từ useAction.
export default function Result({ result }) {
  if (!result) return null
  return (
    <p className={`notice ${result.error ? 'notice-error' : ''}`} role={result.error ? 'alert' : 'status'}>
      {result.error ?? result.done}
    </p>
  )
}
