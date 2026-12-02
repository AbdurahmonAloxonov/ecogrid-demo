import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, MoveUpRight } from 'lucide-react'
import heroImage from '../../assets/public/recycling-hero.webp'
import recoveryImage from '../../assets/public/material-recovery.webp'
import adminImage from '../../assets/public/admin-overview.webp'
import './public.css'

const stages = [
  { label: 'Collection', title: 'The first move matters.', body: 'Material enters the system through coordinated collection. Every route, load and handoff has a place in the operational picture.' },
  { label: 'Smart logistics', title: 'Movement with intent.', body: 'Fleet and workforce activity become visible together, connecting field decisions with the facilities that receive each stream.' },
  { label: 'Processing', title: 'Engineered for recovery.', body: 'At the plant, material is sorted and processed through a sequence designed to retain value rather than lose it.' },
  { label: 'Recovery', title: 'Value is separated out.', body: 'Recovered output is linked back to intake and processing records, so the story of each material can be followed.' },
  { label: 'Manufacturing', title: 'A new beginning.', body: 'Recycled material returns as product inventory. The cycle continues as an industrial system, not a single disposal event.' },
]

export default function PublicHome() {
  const hero = useRef<HTMLElement>(null)
  const process = useRef<HTMLElement>(null)
  const [activeStage, setActiveStage] = useState(0)
  const [motionEnabled, setMotionEnabled] = useState(() => typeof window === 'undefined' || !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!window.matchMedia) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionEnabled(!media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!motionEnabled) return
    let disposed = false
    let cleanup = () => {}
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
      const context = gsap.context(() => {
        gsap.fromTo('.hero-reveal', { y: 45 }, { y: 0, duration: 1.15, stagger: .11, ease: 'power3.out', delay: .15 })
        gsap.to('.public-hero-image', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.fromTo('.vision-line', { yPercent: 35, opacity: .2 }, { yPercent: 0, opacity: 1, stagger: .15, scrollTrigger: { trigger: '#vision', start: 'top 75%', end: 'center center', scrub: 1 } })
        gsap.fromTo('.platform-screen', { y: 90, rotateX: 8, opacity: .5 }, { y: 0, rotateX: 0, opacity: 1, scrollTrigger: { trigger: '#platform', start: 'top 80%', end: 'center 55%', scrub: 1 } })
        process.current?.querySelectorAll('.process-step').forEach((element, index) => {
          ScrollTrigger.create({ trigger: element, start: 'top center', end: 'bottom center', onEnter: () => setActiveStage(index), onEnterBack: () => setActiveStage(index) })
        })
      })
      cleanup = () => context.revert()
    })
    return () => { disposed = true; cleanup() }
  }, [motionEnabled])
  const moveHero = (event: React.PointerEvent<HTMLElement>) => {
    if (!motionEnabled || event.pointerType === 'touch') return
    hero.current?.style.setProperty('--pointer-x', `${(event.clientX / window.innerWidth - .5) * 18}px`)
    hero.current?.style.setProperty('--pointer-y', `${(event.clientY / window.innerHeight - .5) * 14}px`)
  }
  return <main className="public-main">
    <section ref={hero} className="public-hero" onPointerMove={moveHero} aria-labelledby="hero-title">
      <img className="public-hero-image" src={heroImage} alt="Conceptual image of a large recycling facility and conveyor system" fetchPriority="high" />
      <div className="public-hero-shade" /><div className="public-hero-grain" aria-hidden="true" />
      <div className="public-hero-content"><p className="public-eyebrow hero-reveal"><span className="public-eyebrow-line" /> Circular industry, engineered</p><h1 id="hero-title" className="public-hero-title hero-reveal">WASTE IS<br /><em>NOT</em> THE<br />END<span className="emerald-dot">.</span></h1><div className="public-hero-bottom hero-reveal"><p>Engineering the future<br />of circular industry.</p><div className="public-hero-actions"><a href="#process" className="public-button public-button-bright">Explore operations <ArrowDown size={17} /></a><Link to="/admin" className="public-button public-button-outline">Live command center <ArrowUpRight size={17} /></Link></div></div></div>
      <div className="public-hero-side" aria-hidden="true">MATERIAL NEVER STOPS MOVING <span>—</span> ECOGRID / CONCEPT EXPERIENCE</div><a href="#vision" className="public-scroll-cue">Scroll to discover <span aria-hidden="true">↓</span></a><span className="public-hero-caption">Conceptual industrial imagery · not a real ECOGRID site</span>
    </section>

    <section id="vision" className="public-vision"><div className="public-section-index"><span>01 / VISION</span><span>THE CIRCULAR IMPERATIVE</span></div><div className="public-vision-copy"><p className="public-kicker">A different way to see waste</p><h2><span className="vision-line">What leaves one</span><span className="vision-line">system can become</span><span className="vision-line public-outline-text">the beginning</span><span className="vision-line">of another.</span></h2><p className="public-vision-aside">ECOGRID imagines a connected operating layer for the full material journey—from the street to the plant to the next product.</p></div><div className="public-vision-rule"><span>COLLECT</span><span>MOVE</span><span>RECOVER</span><span>MAKE AGAIN</span></div></section>

    <section id="process" ref={process} className="public-process"><div className="public-section-index"><span>02 / THE PROCESS</span><span>ONE CONTINUOUS SYSTEM</span></div><div className="public-process-heading"><p className="public-kicker">The material journey</p><h2>FROM ENDPOINT<br /><em>TO INFINITE LOOP.</em></h2><p>Five connected movements. One clearer view of what happens next.</p></div><div className="public-process-grid"><div className="public-process-visual" onPointerMove={(event) => { if (!motionEnabled) return; const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--depth-x', `${(event.clientX - box.left) / box.width * 16 - 8}px`); event.currentTarget.style.setProperty('--depth-y', `${(event.clientY - box.top) / box.height * 12 - 6}px`) }}><div className="public-process-depth"><img src={recoveryImage} alt="Conceptual close view of recovered material on an industrial conveyor" loading="lazy" /><div className="public-process-photo-shade" /><div className="public-process-frame" /></div><div className="public-process-visual-top"><span>PROCESS / {String(activeStage + 1).padStart(2, '0')}</span><span>INTERACTIVE PHOTO STUDY</span></div><div className="public-process-visual-bottom"><span>{stages[activeStage]?.label}</span><span className="public-process-progress">{stages.map((stage, index) => <button key={stage.label} type="button" className={index === activeStage ? 'active' : ''} onClick={() => { setActiveStage(index); document.getElementById(`stage-${index}`)?.scrollIntoView({ behavior: motionEnabled ? 'smooth' : 'instant', block: 'center' }) }} aria-label={`View ${stage.label} stage`} aria-current={index === activeStage ? 'step' : undefined} />)}</span></div></div><div className="public-process-steps">{stages.map((stage, index) => <article id={`stage-${index}`} key={stage.label} className={index === activeStage ? 'process-step active' : 'process-step'}><span className="process-step-number">{String(index + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}</span><div><p>{stage.label}</p><h3>{stage.title}</h3><span>{stage.body}</span></div></article>)}</div></div><p className="public-photo-note">The spatial process study uses original conceptual imagery. No real facility or machinery model is represented.</p></section>

    <section id="platform" className="public-platform"><div className="public-section-index"><span>03 / THE PLATFORM</span><span>FROM PHYSICAL FLOW TO DIGITAL CLARITY</span></div><div className="public-platform-intro"><div><p className="public-kicker">Built to make the system visible</p><h2>THE OPERATION<br /><em>HAS A PULSE.</em></h2></div><p>Explore a functioning proof of concept that connects simulated fleet, workforce, collection, facilities, reports and local document analysis.</p></div><div className="public-platform-showcase"><div className="public-platform-glow" /><img className="platform-screen" src={adminImage} alt="Actual ECOGRID simulated operations dashboard screenshot" loading="lazy" /><span className="public-screen-label">ACTUAL DEMO INTERFACE <span>·</span> SIMULATED RECORDS</span></div><div className="public-platform-modules"><Link to="/admin/map"><span>01</span>3D GIS command map<MoveUpRight size={18} /></Link><Link to="/admin/fleet"><span>02</span>Fleet and workforce<MoveUpRight size={18} /></Link><Link to="/admin/reports"><span>03</span>Operational intelligence<MoveUpRight size={18} /></Link><Link to="/admin/documents"><span>04</span>Local document analysis<MoveUpRight size={18} /></Link></div><Link to="/admin" className="public-button public-button-bright public-platform-cta">Open the live admin demonstration <ArrowUpRight size={18} /></Link><p className="public-demo-note">Live interface demonstration, simulated data. No production telemetry, connected AI model or customer records.</p></section>

    <section className="public-close"><img src={heroImage} alt="" loading="lazy" aria-hidden="true" /><div className="public-close-shade" /><div className="public-close-content"><div className="public-section-index"><span>04 / THE NEXT CYCLE</span><span>INDUSTRY IN MOTION</span></div><p className="public-kicker">A new industrial perspective</p><h2>THE FUTURE<br />IS <em>CIRCULAR.</em></h2><p>See the material. See the movement. See what becomes possible when the whole system connects.</p><Link to="/admin" className="public-button public-button-bright">Explore the platform <ArrowUpRight size={18} /></Link></div></section>
  </main>
}
