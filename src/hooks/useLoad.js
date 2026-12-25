import { useCallback, useEffect, useState } from 'react'

// Tải dữ liệu khi mở trang. load phải là hàm cố định (khai báo ngoài component).
// status: 'loading' | 'ready' | 'error'. reload() giữ dữ liệu cũ trên màn hình trong lúc tải lại.
export function useLoad(load) {
  const [state, setState] = useState({ status: 'loading', data: null })
  const [turn, setTurn] = useState(0)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setState({ status: 'ready', data }),
      () => current && setState({ status: 'error', data: null }),
    )
    return () => {
      current = false
    }
  }, [load, turn])

  const reload = useCallback(() => setTurn((n) => n + 1), [])
  return { ...state, reload }
}
