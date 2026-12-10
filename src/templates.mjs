import { email, preview, nav, services, products, research, articles } from './content.mjs';
import { enquiryCategories, legacyEnquiryTypes, contactAction, contactFields } from './contact-config.mjs';
import { proposal, diagram, agents, controls, stack, scenario } from './ai-proposal.mjs';

export function escape(text) {
  return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

const arrow = '<span aria-hidden="true">↗</span>';
const button = (label, href, style = '', current = false) => `<a class="button ${style}" href="${escape(href)}"${current ? ' aria-current="page"' : ''}>${escape(label)}${arrow}</a>`;
const textLink = (label, href, accessibleLabel = '') => `<a class="text-link" href="${escape(href)}"${accessibleLabel ? ` aria-label="${escape(accessibleLabel)}"` : ''}>${escape(label)}${arrow}</a>`;
const eyebrow = label => `<p class="eyebrow">${escape(label)}</p>`;
const contactHref = category => `/contact?category=${encodeURIComponent(category)}`;
const mark = '<span class="brand-mark" aria-hidden="true"></span><span>NEXA</span>';
const brand = `<a class="brand" href="/" aria-label="NEXA home">${mark}</a>`;

function header(path) {
  const links = nav.map(([label, href]) => {
    const current = path === href ? ' aria-current="page"' : path.startsWith(href + '/') ? ' aria-current="location"' : '';
    return `<a href="${href}"${current}>${label}</a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="frame header-inner">${brand}
<button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav" hidden>Menu <span aria-hidden="true">+</span></button>
<nav id="site-nav" aria-label="Main">${links}${button('Contact Us', '/contact', 'nav-contact', path === '/contact')}</nav>
</div></header>`;
}

function footer() {
  return `<footer class="footer"><div class="frame footer-grid"><div>${brand}<p>Technology Without Limits.</p></div>
<nav aria-label="Footer">${nav.map(([label, path]) => `<a href="${path}">${label}</a>`).join('')}<a href="/contact">Contact Us</a></nav>
<div class="footer-contact"><a href="mailto:${email}">${email}</a><p>© ${new Date().getUTCFullYear()} NEXA</p></div>
</div></footer>`;
}

const intro = (label, title, description) => `<section class="page-intro"><div class="frame">${eyebrow(label)}<h1>${title}</h1><p class="lead">${escape(description)}</p></div></section>`;
const sectionHead = (label, title, side = '') => `<div class="section-head"><div>${eyebrow(label)}<h2>${title}</h2></div>${side}</div>`;
const cta = (title = 'What are you building?') => `<section class="closing"><div class="frame closing-inner"><h2>${title}</h2>${button('Talk to NEXA', contactHref('General Enquiry'), 'light')}</div></section>`;

const leadership = [
  ['CM', 'Charan Kumar M', 'Founder'],
  ['TK', 'Teja K', 'Chief Executive Officer (CEO)'],
  ['VLS', 'V. Lohit Sai', 'Managing Director'],
  ['TG', 'T. Ganapathi', 'Chief Operating Officer (COO)']
];

const proposalHref = '/ai-lab#' + proposal.id;
const srcset = variants => variants.map(({ file, width }) => `/assets/${escape(file)} ${width}w`).join(', ');

function photoFigure(photo, { eager = false, sizes = '(max-width: 48rem) 92vw, 46vw' } = {}) {
  if (!photo) return '';
  const fallback = photo.fallback.at(-1);
  return `<figure class="editorial-photo${photo.kind === 'product' ? ' product-capture' : ''}">
<picture>${photo.sources.map(({ type, variants }) => `<source type="${type}" srcset="${srcset(variants)}" sizes="${sizes}">`).join('')}
<img src="/assets/${escape(fallback.file)}" srcset="${srcset(photo.fallback)}" sizes="${sizes}" width="${fallback.width}" height="${fallback.height}" alt="${escape(photo.alt)}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>
</figure>`;
}

function pagePhoto(photo) {
  return photo ? `<div class="frame page-photo">${photoFigure(photo, { sizes: '(min-width: 96rem) 86rem, 92vw' })}</div>` : '';
}

const screenshotPending = '<p class="screenshot-note">Official screenshot pending</p>';

function product(item, compact = false, photo) {
  return `<article class="product product-${item.theme}${photo ? ' product-with-photo' : ''}" id="${item.id}">
${photoFigure(photo)}
<div class="product-copy">${eyebrow(item.status)}<h${compact ? 3 : 2}>${item.name}</h${compact ? 3 : 2}><p>${item.summary}</p>${item.id === 'workspace' && !photo ? screenshotPending : ''}${textLink(item.action, item.href)}</div>
</article>`;
}

const home = photos => `<section class="home-hero frame${photos.home ? ' home-with-photo' : ''}">
<div class="hero-copy">${eyebrow('Independent technology company')}
<h1>Technology<br>Without <em>Limits.</em></h1>
<p class="lead">NEXA designs and builds websites, software and AI-powered workflows for organisations with hard problems to solve.</p>
<div class="hero-actions">${button('Explore our work', '/projects')}${textLink('See our services', '/services')}</div>
</div>
${photoFigure(photos.home, { eager: true })}
</section>
<section class="section frame">${sectionHead('Services', 'What we build', textLink('Explore all services', '/services'))}
<div class="service-preview">${[services[0], services[1], services[2]].map(([id, title, benefit]) => `<article><h3><a href="/services#${id}">${escape(title)}${arrow}</a></h3><p>${benefit}</p></article>`).join('')}</div></section>
<section class="section feature-band"><div class="frame">${sectionHead('Products', 'Built by NEXA', textLink('View all products', '/products'))}
<div class="product-grid">${products.slice(0, 2).map(item => product(item, true, item.id === 'workspace' ? photos.workspace : undefined)).join('')}</div></div></section>
<section class="section frame split lab-feature"><div>${eyebrow(proposal.status)}<h2>${proposal.title}</h2></div>
<div><p>${proposal.summary}</p>${textLink('Read the AI Lab proposal', proposalHref)}</div></section>
<section class="section frame">${sectionHead('Selected projects', 'Work in the open', textLink('View projects', '/projects'))}
<div class="entry-list"><article class="entry"><p class="eyebrow">Live preview</p><div><h3>NEXA Workspace</h3><p>Explore the public product preview.</p></div>${textLink('Open Workspace', preview)}</article>
<article class="entry"><p class="eyebrow">Research direction</p><div><h3>Intelligent workflows</h3><p>How can people understand, correct and resume AI-assisted work?</p></div>${textLink('Visit the AI Lab', '/ai-lab')}</article></div></section>
${cta()}`;

const about = photos => `${intro('About NEXA', 'Technology with <em>purpose.</em>', 'NEXA is an independent technology company working across software, design, applied AI and defensive cybersecurity.')}
${pagePhoto(photos.about)}
<section class="section frame split"><div><h2>Vision</h2><p>Make useful, thoughtfully designed technology accessible to organisations building their next product or improving the way they work.</p></div>
<div><h2>Mission</h2><p>Build dependable websites, software and intelligent workflows that people can understand, use and maintain.</p></div></section>
<section class="section feature-band"><div class="frame">${sectionHead('Company philosophy', 'Build around the work.')}
<div class="entry-list"><article class="entry"><h3>Start with the task</h3><p>Learn how people do the work today and decide what a better outcome looks like.</p></article>
<article class="entry"><h3>Design for a handover</h3><p>Use clear interfaces and document choices so teams can operate what we build.</p></article>
<article class="entry"><h3>Build in safeguards</h3><p>Consider accessibility, privacy and security during design and test the places where errors matter most.</p></article></div></div></section>
<section class="section frame" aria-labelledby="leadership-title">
<div class="section-head"><h2 id="leadership-title">Leadership</h2>${textLink('Contact NEXA', '/contact')}</div>
<ul class="leadership-grid" role="list">${leadership.map(([initials, name, role]) => `
<li class="leader-card"><span class="leader-initials" aria-hidden="true">${initials}</span><div><h3>${name}</h3><p>${role}</p></div></li>`).join('')}</ul></section>${cta()}`;

const servicePage = photos => `${intro('Services', 'From a brief to <em>working software.</em>', 'NEXA helps you scope, design and build technology around the people who will use it.')}
<section class="section frame service-directory" aria-label="Service details"><nav aria-label="On this page">${services.map(([id, title]) => `<a href="#${id}">${escape(title)}</a>`).join('')}</nav>
<div>${services.map(([id, title, benefit, detail]) => `<article class="service-detail" id="${id}"><h2>${escape(title)}</h2><p class="service-benefit">${benefit}</p><p>${detail}</p>${photoFigure(photos[id])}</article>`).join('')}</div></section>${cta('Let’s scope your project.')}`;

const productsPage = photos => `${intro('Products', 'Explore what NEXA <em>is building.</em>', 'Visit the public Workspace preview and see what is still in development or at the concept stage.')}
<section class="section frame product-list" aria-label="NEXA products">${products.map(item => product(item, false, item.id === 'workspace' ? photos.workspace : undefined)).join('')}</section>${cta()}`;

const lab = photos => `${intro('AI Lab', 'Research for <em>usable AI.</em>', 'The lab’s research direction centres on AI systems people can inspect, correct and control. These topics describe planned exploration and experiments.')}
${pagePhoto(photos.lab)}
<section class="section frame flagship" id="${proposal.id}" aria-labelledby="proposal-title">
<div class="flagship-head">${eyebrow(proposal.status)}<h2 id="proposal-title">${proposal.title}</h2><p class="lead">${proposal.summary}</p></div>
<figure class="architecture" aria-labelledby="architecture-title">
<h3 id="architecture-title">Proposed execution architecture</h3>
<ol class="architecture-flow">${diagram.map(([title, detail]) => `<li><strong>${title}</strong><span>${detail}</span></li>`).join('')}</ol>
<figcaption><strong>Shared state and audit history</strong><span>PostgreSQL records task state, attempts, evidence references and approvals across execution steps. If review requests a change, the orchestrator routes it back to the relevant specialist with the reviewer’s findings.</span></figcaption>
</figure>
<section class="proposal-section" aria-labelledby="agents-title"><h3 id="agents-title">Specialist agents</h3>
<dl class="proposal-rows">${agents.map(([name, detail]) => `<div><dt>${name}</dt><dd>${detail}</dd></div>`).join('')}</dl></section>
<section class="proposal-section" aria-labelledby="controls-title"><h3 id="controls-title">Workflow and safeguards</h3>
<div class="control-grid">${controls.map(([name, detail]) => `<article><h4>${name}</h4><p>${detail}</p></article>`).join('')}</div></section>
<section class="proposal-section" aria-labelledby="stack-title"><h3 id="stack-title">Proposed technology stack</h3>
<dl class="proposal-rows stack-rows">${stack.map(([layer, technology, detail]) => `<div><dt>${layer}</dt><dd><strong>${technology}</strong><span>${detail}</span></dd></div>`).join('')}</dl></section>
<section class="proposal-section scenario" aria-labelledby="scenario-title">${eyebrow('Illustrative scenario')}
<h3 id="scenario-title">Build a secure audit-log export</h3><ol>${scenario.map(step => `<li>${step}</li>`).join('')}</ol></section>
</section>
<section class="section frame">${sectionHead('Research agenda', 'Areas of exploration')}
<div class="entry-list">${research.map(([title, detail]) => `<article class="entry"><h3>${title}</h3><p>${detail}</p></article>`).join('')}</div></section>
<section class="section feature-band"><div class="frame split"><h2>Research collaboration</h2><div><p>Get in touch to discuss a research question or an experiment.</p>${textLink('Propose a collaboration', contactHref('Business Collaboration & Partnership'))}</div></div></section>`;

const projectPage = photos => `${intro('Projects', 'A record of <em>what we’re building.</em>', 'Product previews, active development and concept work from NEXA.')}
<section class="section frame" aria-label="Project directory"><div class="entry-list">
<article class="entry"><p class="eyebrow">Live preview</p><div><h2>NEXA Workspace</h2><p>Public product preview supplied by NEXA.</p>${photos.workspace ? photoFigure(photos.workspace) : screenshotPending}</div>${textLink('Open Workspace', preview)}</article>
<article class="entry"><p class="eyebrow">In development</p><div><h2>NEXA Desktop Assistant</h2><p>Desktop product with release details to come.</p></div>${textLink('About the assistant', '/products#desktop')}</article>
<article class="entry"><p class="eyebrow">Exploratory</p><div><h2>Intelligent workflows</h2><p>Concept work on AI workflow review, corrections and recovery.</p></div>${textLink('View the research agenda', '/ai-lab')}</article>
</div><p class="note">Completed project case studies will appear here when they’re ready for publication.</p></section>${cta()}`;

const insights = photos => `${intro('Insights', 'Notes from <em>NEXA.</em>', 'Perspectives on engineering, product development and applied AI.')}
${pagePhoto(photos.insights)}
<section class="section frame" aria-label="Published articles"><div class="entry-list">${articles.map(article => `<article class="entry"><p class="eyebrow">${article.category}</p><div><h2>${article.title}</h2><p>${article.summary}</p></div>${textLink('Read article', '/insights/' + article.id, 'Read article — ' + article.title)}</article>`).join('')}</div>
<p class="note">Insights are published with website releases. There’s currently no online publishing dashboard.</p></section>`;

function articlePage(article) {
  return `${intro(article.category, escape(article.title), article.summary)}<article class="section frame reading">
${textLink('Back to Insights', '/insights')}
${article.sections.map(([title, detail]) => `<section><h2>${title}</h2><p>${detail}</p></section>`).join('')}</article>`;
}

function enquiryField(name, label, control, { optional = false, hint = '' } = {}) {
  const error = 'enquiry-' + name + '-error';
  const hintId = 'enquiry-' + name + '-hint';
  const id = 'enquiry-' + name;
  const attrs = `id="${id}" name="${name}" aria-describedby="${hint ? hintId + ' ' : ''}${error}"${optional ? '' : ' required'}`;
  return `<div class="enquiry-field"><label for="${id}"><span>${label}${optional
    ? ' <span class="muted">(optional)</span>' : ' <span class="required-mark" aria-hidden="true">*</span>'}</span></label>
${control(attrs)}${hint ? `<p id="${hintId}" class="note">${hint}</p>` : ''}
<p id="${error}" class="field-error" hidden></p></div>`;
}

function form(config) {
  const [messageMin, messageMax] = contactFields.message;
  const input = (name, type, autocomplete = '') => attrs => {
    const [minimum, maximum] = contactFields[name];
    return `<input ${attrs} type="${type}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${minimum ? ` minlength="${minimum}"` : ''} maxlength="${maximum}">`;
  };
  const categorySelect = attrs => `<select ${attrs}>
<option value="" selected disabled>Select a category</option>
${enquiryCategories.map(category => {
    const aliases = Object.keys(legacyEnquiryTypes).filter(key => legacyEnquiryTypes[key] === category);
    return `<option value="${escape(category)}"${aliases.length ? ` data-legacy-types="${escape(aliases.join('|'))}"` : ''}>${escape(category)}</option>`;
  }).join('')}
</select>`;
  return `<noscript><p>JavaScript is required to send enquiries online. You can reach us at <a href="mailto:${email}">${email}</a>.</p></noscript>
<form id="enquiry-form" action="/api/contact" method="post">
<p class="note">Fields marked * are required.</p>
${enquiryField('category', 'Enquiry category', categorySelect)}
<div class="field-pair">${enquiryField('name', 'Full Name', input('name', 'text', 'name'))}
${enquiryField('email', 'Email Address', input('email', 'email', 'email'))}</div>
${enquiryField('organization', 'Company / Organization', input('organization', 'text', 'organization'), { optional: true })}
${enquiryField('subject', 'Subject', input('subject', 'text'))}
${enquiryField('message', 'Message / Project Requirements', attrs => `<textarea ${attrs} rows="6" minlength="${messageMin}" maxlength="${messageMax}"></textarea>`,
    { hint: `Use ${messageMin}–${messageMax} characters to tell us what you need. We’ll use your details to reply to this enquiry.` })}
<div hidden><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
${config?.siteKey ? `<div class="contact-verification" data-sitekey="${escape(config.siteKey)}" data-action="${contactAction}" data-size="compact"></div>` : ''}
<div class="form-actions"><button class="button" type="submit" disabled aria-describedby="form-status"><span data-submit-label>Send enquiry</span> ${arrow}</button>
<button class="text-link" type="button" data-new-attempt hidden>Start a new submission</button></div>
<p id="form-status" class="form-status" role="status" aria-live="polite" aria-atomic="true">${config?.siteKey ? 'Online submission requires JavaScript and verification. You can also email NEXA directly.' : 'Online submission is unavailable. Please use the direct email link on this page.'}</p>
</form>`;
}

function contactPage(config, photos) {
  const heading = escape("Let's Talk About Your Project");
  return `${intro('Contact Us', heading, "Have an idea, need a technology solution, or want to collaborate with NEXA? Tell us what you're looking for.")}
<section class="section frame contact-layout"><div><h2>Email NEXA directly</h2><p><a href="mailto:${email}">${email}</a></p>${photoFigure(photos.contact)}</div>
<div class="contact-panel"><h2>Enquiry centre</h2>${form(config)}</div></section>`;
}

export function pages(config, photos = {}) {
  return [
    { path: '/', title: 'Technology Without Limits.', description: 'NEXA is an independent technology company building websites, software and AI-powered workflows.', body: home(photos) },
    { path: '/about', title: 'About', description: 'Learn about NEXA’s mission, vision, principles and leadership.', body: about(photos) },
    { path: '/services', title: 'Services', description: 'Web, software, AI automation, SaaS, cybersecurity, design and digital transformation services from NEXA.', body: servicePage(photos) },
    { path: '/products', title: 'Products', description: 'Explore the NEXA Workspace public preview, the Desktop Assistant and future product concepts.', body: productsPage(photos) },
    { path: '/ai-lab', title: 'AI Lab', description: 'Explore the proposed NEXA Multi-Agent Intelligence initiative and the NEXA AI Lab research agenda.', body: lab(photos) },
    { path: '/projects', title: 'Projects', description: 'Browse NEXA product previews, active development and concept projects.', body: projectPage(photos) },
    { path: '/insights', title: 'Insights', description: 'Technical articles from NEXA on engineering, product development and applied AI.', body: insights(photos) },
    { path: '/contact', title: 'Contact Us', description: 'Contact NEXA about projects, partnerships, collaboration and general enquiries.', body: contactPage(config, photos) },
    ...articles.map(article => ({ path: '/insights/' + article.id, title: article.title, description: article.summary, body: articlePage(article), article: true })),
    { path: '/404', title: 'Page not found', description: 'This page could not be found.', body: intro('404', 'Page not found.', 'The address may have changed.') + `<div class="frame error-action">${button('Back to home', '/')}</div>` }
  ];
}

export function render(page, site, assets) {
  const title = page.path === '/' ? 'NEXA — ' + page.title : page.title + ' — NEXA';
  const canonical = site.origin && page.path !== '/404' ? site.origin + page.path : '';
  const social = canonical && assets.social ? assets.social : null;
  const structured = canonical && page.path === '/' ? {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'NEXA',
    url: canonical,
    slogan: 'Technology Without Limits.',
    email
  } : null;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(page.description)}">
<meta name="theme-color" content="#f7f4ed">
<meta name="robots" content="${site.indexable && page.path !== '/404' ? 'index,follow' : 'noindex,follow'}">
<meta property="og:site_name" content="NEXA"><meta property="og:type" content="${page.article ? 'article' : 'website'}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(page.description)}">
${canonical ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}">` : ''}
${social ? `<meta property="og:image" content="${escape(site.origin + '/assets/' + social.file)}">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="${social.width}"><meta property="og:image:height" content="${social.height}">
<meta property="og:image:alt" content="${escape(social.alt)}"><meta name="twitter:card" content="summary_large_image">` : ''}
${structured ? `<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>` : ''}
<link rel="icon" type="image/png" href="/assets/${assets.icon}"><link rel="stylesheet" href="/assets/${assets.css}">
<script type="module" src="/assets/${assets.script}"></script>
</head><body>${header(page.path)}<main id="main" tabindex="-1">${page.body}</main>${footer()}</body></html>`;
}
