import styles from './Video.module.css'

// YouTube cần biết trang nào đang nhúng video (referrerPolicy), nếu không sẽ báo lỗi.
export default function Video({ embed, title }) {
  return (
    <iframe
      className={styles.video}
      src={embed}
      title={title}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  )
}
