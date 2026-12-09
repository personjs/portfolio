import { NavLink, Outlet } from 'react-router'
import { site } from '../content/site'

export default function Layout() {
  return (
    <>
      <header className="site-header">
        <a href={site.home} className="site-name">
          {site.name}
        </a>
        <nav>
          <NavLink to="/" end>
            Galleries
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
