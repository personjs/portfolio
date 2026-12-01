import { site } from '../content/site'

export default function About() {
  return (
    <section className="prose">
      <h1>About</h1>
      <p>{site.about}</p>
      <p>
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </section>
  )
}
