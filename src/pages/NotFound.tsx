import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="about">
      <h1>Not found</h1>
      <p className="about-text">There is nothing at this address.</p>
      <p>
        <Link className="about-email" to="/">
          Back to the galleries
        </Link>
      </p>
    </section>
  )
}
