import { useState } from 'react';

const navItems = [
  ['About', '#about'], ['Services', '#services'], ['Products', '#products'],
  ['AI Lab', '#lab'], ['Projects', '#projects'], ['Insights', '#insights']
];

const services = [
  { no: '01', title: 'Digital products', text: 'Websites, applications and SaaS platforms designed around real people and real problems.', tags: 'WEB · MOBILE · SAAS' },
  { no: '02', title: 'AI & automation', text: 'Practical AI experiences and connected workflows that make complex work feel simpler.', tags: 'AI SYSTEMS · WORKFLOWS' },
  { no: '03', title: 'Cybersecurity', text: 'Security-minded engineering, application reviews and a stronger foundation for digital trust.', tags: 'APPSEC · SECURITY' },
  { no: '04', title: 'Experience & design', text: 'Clear interfaces, considered interactions and visual systems built to last beyond a trend.', tags: 'UI/UX · DESIGN SYSTEMS' }
];

const products = [
  { number: 'N / 01', name: 'NEXA Workspace', kind: 'AI WORKSPACE', description: 'A focused AI workspace bringing everyday assistance and useful tools into one considered environment.', status: 'LIVE PREVIEW', href: 'https://nexa-two-gray.vercel.app/' },
  { number: 'N / 02', name: 'NEXA Desktop', kind: 'DESKTOP ASSISTANT', description: 'A desktop companion concept exploring natural interaction, useful automation and a more personal computing experience.', status: 'IN DEVELOPMENT', href: null },
  { number: 'N / 03', name: 'Future systems', kind: 'RESEARCH & DEVELOPMENT', description: 'New product concepts, connected agents and tools shaped through experiments and user feedback.', status: 'EXPLORATION', href: null }
];

const projects = [
  { category: 'AI WORKSPACE', title: 'A calmer place to work with AI', detail: 'An evolving workspace concept focused on making AI assistance useful, clear and accessible.', link: 'https://nexa-two-gray.vercel.app/', action: 'Explore live preview' },
  { category: 'LEARNING PLATFORM', title: 'Learning through practice', detail: 'A project exploring structured, hands-on learning experiences for emerging technical skills.', link: null, action: 'Case study coming soon' },
  { category: 'DESKTOP SYSTEMS', title: 'A more capable desktop', detail: 'Research into voice interaction, system assistance and carefully scoped desktop automation.', link: null, action: 'In development' }
];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '→'}</span>;
}

function Brand({ footer = false }) {
  return <a className={`brand ${footer ? 'brand-footer' : ''}`} href="#top" aria-label="NEXA home">
    <span className="brand-mark">N<span>.</span></span><span className="brand-name">NEXA</span>
  </a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="nav-wrap">
      <Brand />
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? 'Close' : 'Menu'} <span>{open ? '−' : '+'}</span></button>
      <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
        {navItems.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a className="nav-contact" href="#contact" onClick={() => setOpen(false)}>Let’s talk <Arrow diagonal /></a>
      </nav>
    </div>
  </header>;
}

function SectionLabel({ children, number }) {
  return <div className="section-label"><span>{number}</span><span>{children}</span></div>;
}

function Hero() {
  return <section className="hero section-shell" id="top">
    <div className="hero-topline"><span>INDEPENDENT TECHNOLOGY STUDIO</span><span>BUILDING WHAT’S NEXT · EST. 2024</span></div>
    <div className="hero-main">
      <div className="hero-copy">
        <p className="eyebrow"><i /> IDEAS INTO IMPACT</p>
        <h1>Technology<br /><em>without</em> limits<span className="period">.</span></h1>
        <div className="hero-bottom">
          <p className="hero-intro">We shape thoughtful digital products, intelligent systems and secure experiences for a world that never stands still.</p>
          <a className="text-link" href="#services">Discover what we do <Arrow /></a>
        </div>
      </div>
      <div className="hero-art" aria-label="Abstract architectural composition">
        <div className="art-index">FIG. 001 <span>THE NEXA PRINCIPLE</span></div>
        <div className="art-grid">
          <div className="art-block art-block-dark"><span>THINK</span><b>01</b></div>
          <div className="art-block art-block-orange"><span>MAKE</span><b>02</b></div>
          <div className="art-block art-block-line"><span>MOVE</span><b>03</b></div>
          <div className="art-ring"><div className="ring-inner">N<span>.</span></div></div>
        </div>
        <div className="art-caption"><span>CURIOUS BY NATURE.</span><span>PRECISE BY DESIGN.</span></div>
      </div>
    </div>
    <div className="hero-foot"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /><span>01 — 08</span></div>
  </section>;
}

function About() {
  return <section className="section-shell about-section" id="about">
    <SectionLabel number="01">A little about us</SectionLabel>
    <div className="about-grid">
      <h2>Technology should<br />move <em>people</em> forward.</h2>
      <div className="about-copy">
        <p className="lead">NEXA is an independent technology initiative driven by curiosity, craft and the belief that useful innovation should feel human.</p>
        <p>We bring product thinking, engineering and design together to explore better ways of working and living with technology. We value clarity over noise, useful outcomes over empty complexity, and progress built on strong foundations.</p>
        <a className="text-link" href="#contact">Get to know NEXA <Arrow /></a>
      </div>
    </div>
    <div className="principles">
      <div><span>01 / CLARITY</span><p>Make the complex understandable.</p></div>
      <div><span>02 / CURIOSITY</span><p>Keep asking better questions.</p></div>
      <div><span>03 / RESPONSIBILITY</span><p>Build with care and intention.</p></div>
    </div>
  </section>;
}

function Services() {
  return <section className="section-shell services-section" id="services">
    <SectionLabel number="02">What we do</SectionLabel>
    <div className="section-heading-row"><h2>Good thinking.<br /><em>Useful technology.</em></h2><p>From the first sketch to the final detail, we focus on work that solves a meaningful problem.</p></div>
    <div className="service-list">{services.map(item => <article className="service-row" key={item.no}>
      <span className="service-no">{item.no}</span><h3>{item.title}</h3><p>{item.text}</p><span className="service-tags">{item.tags}</span><Arrow diagonal />
    </article>)}</div>
  </section>;
}

function Products() {
  return <section className="section-shell products-section" id="products">
    <SectionLabel number="03">Things we’re making</SectionLabel>
    <div className="section-heading-row"><h2>Built at<br /><em>NEXA.</em></h2><p>Our products are experiments in making technology more capable, more accessible and more human.</p></div>
    <div className="product-grid">{products.map((item, index) => <article className={`product-card product-card-${index + 1}`} key={item.number}>
      <div className="product-card-top"><span>{item.number}</span><span className="product-symbol">{index === 0 ? 'N/' : index === 1 ? '⌘' : '＋'}</span></div>
      <div><span className="eyebrow">{item.kind}</span><h3>{item.name}</h3><p>{item.description}</p></div>
      <div className="product-card-bottom"><span className="status"><i />{item.status}</span>{item.href ? <a href={item.href} target="_blank" rel="noreferrer" aria-label={`Open ${item.name}`}><Arrow diagonal /></a> : <span className="muted-arrow">↗</span>}</div>
    </article>)}</div>
  </section>;
}

function Lab() {
  return <section className="lab-section" id="lab">
    <div className="section-shell lab-inner">
      <SectionLabel number="04">The NEXA lab</SectionLabel>
      <div className="lab-content">
        <div><p className="eyebrow light-eyebrow"><i /> EXPERIMENTS IN PROGRESS</p><h2>Curiosity is<br />our <em>engine.</em></h2></div>
        <div className="lab-copy"><p>We explore emerging ideas in AI, multi-agent collaboration, automation and the next generation of digital tools.</p><p>Not every experiment becomes a product. Every experiment should teach us something.</p><a className="light-link" href="#contact">Talk about an idea <Arrow /></a></div>
      </div>
      <div className="lab-bottom"><span>RESEARCH AREAS</span><div><span>01 / APPLIED AI</span><span>02 / MULTI-AGENT SYSTEMS</span><span>03 / HUMAN-CENTRED AUTOMATION</span><span>04 / DIGITAL TRUST</span></div></div>
    </div>
  </section>;
}

function Projects() {
  return <section className="section-shell projects-section" id="projects">
    <SectionLabel number="05">Selected work & explorations</SectionLabel>
    <div className="section-heading-row"><h2>Work in<br /><em>progress.</em></h2><p>A growing collection of products, prototypes and ideas. We’ll publish detailed case studies as each project is ready to share.</p></div>
    <div className="project-list">{projects.map((item, index) => <article className="project-row" key={item.title}>
      <div className={`project-visual project-visual-${index + 1}`}><span>{['N / 01', 'FIELD / 02', 'DESK / 03'][index]}</span><b>{['N.', 'F.', '⌘'][index]}</b></div>
      <div className="project-info"><span className="eyebrow">{item.category}</span><h3>{item.title}</h3><p>{item.detail}</p><span className="project-action">{item.link ? <a href={item.link} target="_blank" rel="noreferrer">{item.action} <Arrow diagonal /></a> : item.action}</span></div>
      <span className="project-index">0{index + 1}</span>
    </article>)}</div>
  </section>;
}

function Insights() {
  return <section className="section-shell insights-section" id="insights">
    <SectionLabel number="06">Notes from NEXA</SectionLabel>
    <div className="insights-row"><h2>Ideas worth<br /><em>thinking about.</em></h2><div><p>We’re preparing a space for field notes, technical explorations and perspectives on building with technology.</p><span className="coming-note"><i /> EDITORIAL SERIES — COMING SOON</span></div></div>
    <div className="insight-placeholder"><span>THE NEXA JOURNAL</span><span>RESEARCH · NOTES · PERSPECTIVES</span><span>07 / 08</span></div>
  </section>;
}

function Contact() {
  return <section className="contact-section" id="contact">
    <div className="section-shell contact-inner">
      <SectionLabel number="07">Start a conversation</SectionLabel>
      <div className="contact-main"><h2>Have a good<br /><em>question?</em></h2><div className="contact-aside"><p>Have a project in mind, want to collaborate, or simply curious about what we’re building? We’d like to hear from you.</p><a className="contact-email" href="mailto:contact.nexa.techx@gmail.com">contact.nexa.techx@gmail.com <Arrow diagonal /></a></div></div>
      <div className="contact-bottom"><span>PROJECT ENQUIRIES · PARTNERSHIPS · GENERAL HELLO</span><a href="mailto:contact.nexa.techx@gmail.com">WRITE TO NEXA <Arrow diagonal /></a></div>
    </div>
  </section>;
}

function Footer() {
  return <footer className="site-footer"><div className="section-shell footer-main"><Brand footer /><p>Technology without limits.<br />Built with intention.</p><div className="footer-links"><a href="#top">Back to top ↑</a><a href="mailto:contact.nexa.techx@gmail.com">Email NEXA ↗</a><a href="https://github.com/minamanoori-charankumar" target="_blank" rel="noreferrer">GitHub ↗</a></div></div><div className="section-shell footer-legal"><span>© {new Date().getFullYear()} NEXA. ALL RIGHTS RESERVED.</span><span>INDEPENDENT TECHNOLOGY STUDIO</span><span>MADE TO MOVE FORWARD.</span></div></footer>;
}

export default function App() {
  return <><Header /><main><Hero /><About /><Services /><Products /><Lab /><Projects /><Insights /><Contact /></main><Footer /></>;
}
