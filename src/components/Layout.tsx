import { Link, Outlet } from 'react-router'
import { site } from '../content/site'

export default function Layout() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-name">
          {site.name}
        </Link>
        <nav>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
