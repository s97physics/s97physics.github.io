import { Link } from 'react-router'
import { site } from '../../config/site.js'
import styles from './Brand.module.css'

export default function Brand() {
  return (
    <Link to="/" className={styles.brand}>
      <img src="/s97-icon.svg" alt="" width="36" height="36" />
      {site.name}
    </Link>
  )
}
