import style from './content.module.css'

function Content({ children }) {
  return (
    <main className={style.content}>
      {children}
    </main>
  )
}

export default Content
