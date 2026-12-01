import { site } from '../content/site'

export default function About() {
  return (
    <section className="about">
      <title>{`About | ${site.name}`}</title>
      <h1>About</h1>
      <p className="about-text">{site.about}</p>
      <p>
        <a className="about-email" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </p>
    </section>
  )
}
