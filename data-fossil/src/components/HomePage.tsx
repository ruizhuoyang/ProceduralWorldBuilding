import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import HomeHeroCanvas from './HomeHeroCanvas'
import './HomePage.css'
import shapeImg from '../assets/about/shape.webp'
import surfaceImg from '../assets/about/surface.webp'
import stellarImg from '../assets/about/stellar.webp'
import crackImg from '../assets/about/crack.webp'

type Props = {
  onEnter: () => void
}

const ABOUT = [
  'Rock holds traces of events that happened long before us. Digital records can be erased in seconds, yet a backup can keep a birthday, an old address, or a date you once marked long after you’ve forgotten why it mattered.',
  'In Data Fossil, the digits of a number you choose shape a stone. You can leave a short note about what it means to you, then send the stone into orbit. As fossils collide and form planets, they leave imprints you can discover on the surface.',
  'If a record outlasts the memory that gave it meaning, what has been preserved?',
]

/** How a fossil is generated, step by step. */
const BUILD: { title: string; text: string; img?: string; alt?: string }[] = [
  {
    title: 'Digits → seed',
    text: 'Your number is hashed into a seed. Every random choice after that comes from it, so the same digits always grow the same stone.',
  },
  {
    title: 'Shape',
    text: 'An icosphere is pushed in and out by 3D fBm noise, a bump for each digit and fine grain. Landform layers (volcano, basin, cave, mountain ridge) are scattered over it as shaped kernels.',
    img: shapeImg,
    alt: 'The same stone without landforms, and with volcano, basin, cave and ridge layers',
  },
  {
    title: 'Surface',
    text: 'A GLSL shader paints the stone from 3D noise and height: a colour palette that changes with altitude, plus six materials (metal, rock, liquid, crystal, ice, gas giant with flowing bands).',
    img: surfaceImg,
    alt: 'The six materials: metal, rock, liquid, crystal, ice and gas giant',
  },
  {
    title: 'Atmosphere & surface walk',
    text: 'Particles drift through a curl-noise vector field. Down on the surface, flowing mist ribbons guide you to the imprints other fossils left.',
  },
  {
    title: 'Interior',
    text: 'A cutaway shows crust, mantle and core, with the layers following the terrain above them. Gas giants show misty shells instead.',
  },
  {
    title: 'Stellar systems',
    text: 'Fossils orbit a star on their own tracks. When two collide, they merge into a planet that carries an impact imprint. You can build several star systems and fly between them.',
    img: stellarImg,
    alt: 'Fossils on their orbits around a star',
  },
  {
    title: 'Crack & shatter',
    text: 'The crust breaks along a Voronoi diagram: wide glowing rifts, with finer cracks branching off them. Then the stone splits into real chunks along the rifts and drifts apart.',
    img: crackImg,
    alt: 'The stone cracked along glowing rifts, then shattered into chunks',
  },
  {
    title: 'Memory',
    text: 'Fossils, notes and formed planets are saved in the browser, or to the cloud with Firebase when you sign in.',
  },
]

/** Course techniques (Procedural World Building, Jose Sanchez) and where they appear here. */
const COURSE: { cls: string; topic: string; use: string }[] = [
  {
    cls: '01–02',
    topic: 'React + Three.js, geometry, shaders, back end',
    use: 'The whole app: a Three.js scene driven by React palettes, a wireframe toggle, and Firebase for sign-in and cloud saves.',
  },
  {
    cls: '03',
    topic: 'PCG 01 · Maps: noise as a function of position',
    use: 'Perlin-style fBm and cellular noise shape and colour the stone, all evaluated in 3D so there are no seams.',
  },
  {
    cls: '04',
    topic: 'PCG 02 · Voxels, density & CSG',
    use: '“Sphere distance plus variation makes a planet”: a radial field, with caves and basins carved out by subtraction, and an interior made of nested layers.',
  },
  {
    cls: '05',
    topic: 'PCG 03 · Shaders (GLSL) & Markdown docs',
    use: 'Custom vertex and fragment shaders for the stone, gas bands, ice, cracks and particle stars. The project is documented in Markdown.',
  },
  {
    cls: '06',
    topic: 'PCG 04 · Distributions, paths, vector fields & particles',
    use: 'Landforms are scattered by count and cluster settings. Mist ribbons trace paths toward the imprints. Atmosphere, smoke and impact debris move through vector fields.',
  },
  {
    cls: '07',
    topic: 'PCG 05 · Branching systems & levels of detail',
    use: 'Fine cracks branch off the rifts and stop part-way, a branching-growth idea. The mesh gets denser for the surface walk (level of detail).',
  },
  {
    cls: '11',
    topic: 'DOC 02 · Debug & visualize',
    use: 'The debug layers: a heatmap of which term shaped each vertex, a build timelapse, collision radii, an event log and a performance overlay.',
  },
]

export default function HomePage({ onEnter }: Props) {
  const { ready, user, busy, error, signInWithGoogle, signOutUser } = useAuth()
  const [aboutOpen, setAboutOpen] = useState(false)

  useEffect(() => {
    if (!aboutOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAboutOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aboutOpen])

  return (
    <div className="home">
      <aside className="home__copy" aria-label="Data Fossil introduction">
        <h1 className="home__title">Data Fossil</h1>
        <p className="home__lede">
          Turn a number into a fossil and discover the traces it leaves on a planet.
        </p>

        <div className="home__actions">
          <button type="button" className="home__enter" onClick={onEnter}>
            Enter
          </button>

          {ready ? (
            user ? (
              <div className="home__auth home__auth--in">
                <span className="home__user" title={user.email ?? ''}>
                  {user.displayName ?? user.email}
                </span>
                <button
                  type="button"
                  className="home__quiet"
                  disabled={busy}
                  onClick={() => void signOutUser()}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="home__quiet"
                disabled={busy}
                onClick={() => void signInWithGoogle()}
              >
                Sign in with Google
              </button>
            )
          ) : null}

          <button
            type="button"
            className="home__quiet"
            aria-haspopup="dialog"
            aria-expanded={aboutOpen}
            onClick={() => setAboutOpen(true)}
          >
            About Data Fossil
          </button>
        </div>

        {error ? (
          <p className="home__error" role="status">
            {error}
          </p>
        ) : null}
      </aside>

      <div className="home__stage">
        <HomeHeroCanvas />
      </div>

      {aboutOpen ? (
        <div
          className="home__about-page"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-heading"
        >
          <button
            type="button"
            className="home__about-close"
            aria-label="Close"
            onClick={() => setAboutOpen(false)}
          >
            ×
          </button>
          <div className="home__about-panel">
            <h2 id="about-heading" className="home__about-heading">
              About Data Fossil
            </h2>
            <div className="home__about-body">
              {ABOUT.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
            </div>

            <section className="home__about-section" aria-labelledby="about-build">
              <h3 id="about-build" className="home__about-subhead">
                How it’s built
              </h3>
              <ol className="home__about-steps">
                {BUILD.map((step) => (
                  <li key={step.title} className={step.img ? 'has-img' : undefined}>
                    <span className="home__about-step-title">{step.title}</span>
                    <span className="home__about-step-text">{step.text}</span>
                    {step.img ? (
                      <img
                        className="home__about-step-img"
                        src={step.img}
                        alt={step.alt ?? ''}
                        width={960}
                        height={540}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>

            <section className="home__about-section" aria-labelledby="about-course">
              <h3 id="about-course" className="home__about-subhead">
                From the course
              </h3>
              <p className="home__about-note">
                Procedural World Building, Design Tech 2026 (Jose Sanchez). The techniques from
                class and where they show up in Data Fossil:
              </p>
              <dl className="home__about-course">
                {COURSE.map((row) => (
                  <div key={row.cls} className="home__about-course-row">
                    <dt>
                      <span className="home__about-class">Class {row.cls}</span>
                      <span className="home__about-topic">{row.topic}</span>
                    </dt>
                    <dd>{row.use}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  )
}
