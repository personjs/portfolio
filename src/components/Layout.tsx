import { Link, NavLink, Outlet } from 'react-router'
import { site } from '../content/site'

export default function Layout() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-name">
          {site.name}
        </Link>
        <nav>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
