import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="prose">
      <h1>Not found</h1>
      <p>There is nothing at this address.</p>
      <p>
        <Link to="/">Back to the galleries</Link>
      </p>
    </section>
  )
}
