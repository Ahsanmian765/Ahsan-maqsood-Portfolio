// Utilities
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => r.querySelectorAll(s);

// Preloader
window.addEventListener('load', () => {
	setTimeout(() => $('#preloader')?.classList.add('hidden'), 400);
});

// Theme Toggle
(function themeInit() {
	const root = document.documentElement;
	const saved = localStorage.getItem('theme');
	if (saved === 'light') root.classList.add('light');
	$('#themeToggle')?.addEventListener('click', () => {
		root.classList.toggle('light');
		localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
	});
})();

// Navbar mobile
(function navInit() {
	const btn = $('#hamburger');
	const links = $('.nav-links');
	btn?.addEventListener('click', () => {
		const isOpen = links.classList.toggle('open');
		btn.setAttribute('aria-expanded', String(isOpen));
	});
	$$('.nav-links a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
})();

// Footer year
{ const yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear(); }

// Privacy dialog
(function privacyInit() {
	const dialog = $('#privacyDialog');
	$('#showPrivacy')?.addEventListener('click', (e) => { e.preventDefault(); dialog.showModal(); });
	$('#closePrivacy')?.addEventListener('click', () => dialog.close());
})();

// Parallax
(function parallaxInit() {
	const els = [...$$('[data-parallax]')];
	const onScroll = () => {
		const y = window.scrollY;
		els.forEach(el => {
			const speed = Number(el.dataset.speed || 0.1);
			el.style.transform = `translateY(${y * speed}px)`;
		});
	};
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();
})();

// GSAP Intro and Scroll Animations
(function gsapInit() {
	if (!window.gsap) return;
	const { gsap, ScrollTrigger } = window;
	gsap.registerPlugin(ScrollTrigger);
	gsap.from('.split', { yPercent: 40, opacity: 0, duration: 0.9, ease: 'power3.out' });
	gsap.to('.floating-cards .card', { y: -10, repeat: -1, yoyo: true, stagger: 0.15, duration: 1.2, ease: 'sine.inOut' });
	$$('.section').forEach(sec => {
		gsap.from(sec, { opacity: 0, y: 40, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 85%' } });
	});
})();

// Testimonials Carousel
(function carouselInit() {
	const track = $('.carousel-track');
	const cards = [...$$('.tcard')];
	let index = 0;
	const update = () => {
		const w = cards[0]?.getBoundingClientRect().width || 0;
		track.style.transform = `translateX(${-index * (w + 16)}px)`;
	};
	$('.carousel .next')?.addEventListener('click', () => { index = (index + 1) % cards.length; update(); });
	$('.carousel .prev')?.addEventListener('click', () => { index = (index - 1 + cards.length) % cards.length; update(); });
	window.addEventListener('resize', update);
	update();
})();

// Timeline interactions
(function timelineInit() {
	const buttons = [...$$('.milestone')];
	const title = $('#timelineTitle');
	const content = $('#timelineContent');
	const media = $('#timelineMedia');
	buttons.forEach(btn => {
		btn.addEventListener('click', () => {
			buttons.forEach(b => b.classList.remove('active'));
			btn.classList.add('active');
			title.textContent = btn.dataset.title || '';
			content.textContent = btn.dataset.content || '';
			if (btn.dataset.media) media.src = btn.dataset.media;
		});
		btn.addEventListener('mouseenter', () => btn.classList.add('hover'));
		btn.addEventListener('mouseleave', () => btn.classList.remove('hover'));
	});
})();

// Skills: Radar Chart
(function radarInit() {
	const ctx = $('#radarChart');
	if (!ctx || !window.Chart) return;
	const data = {
		labels: ['Frontend', 'Backend', 'DevOps', 'Testing', 'UX', 'Perf'],
		datasets: [{
			label: 'Proficiency',
			data: [90, 80, 70, 75, 85, 92],
			borderColor: getComputedStyle(document.documentElement).getPropertyValue('--primary'),
			backgroundColor: 'rgba(110, 231, 255, .15)',
			pointBackgroundColor: '#fff',
			pointRadius: 3,
			fill: true
		}]
	};
	new Chart(ctx, {
		type: 'radar',
		data,
		options: {
			responsive: true,
			scales: { r: { angleLines: { color: 'rgba(255,255,255,.1)' }, grid: { color: 'rgba(255,255,255,.1)' }, suggestedMin: 0, suggestedMax: 100, ticks: { display: false } } },
			plugins: { legend: { display: false } }
		}
	});
})();

// Skills: Rotating 3D Sphere of tags
(function sphereInit() {
	const container = $('.sphere');
	if (!container) return;
	const tags = [...container.querySelectorAll('span')];
	const radius = 110;
	const len = tags.length;
	// distribute points on sphere using Fibonacci lattice
	for (let i = 0; i < len; i++) {
		const phi = Math.acos(1 - 2 * (i + 0.5) / len);
		const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
		const x = radius * Math.cos(theta) * Math.sin(phi);
		const y = radius * Math.sin(theta) * Math.sin(phi);
		const z = radius * Math.cos(phi);
		tags[i].style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
	}
	let rotX = 0, rotY = 0;
	const animate = () => {
		rotX += 0.002; rotY += 0.003;
		tags.forEach((el, i) => {
			const t = el.style.transform.match(/translate3d\((.*)\)/)?.[1].split(',').map(v => parseFloat(v));
			if (!t) return;
			let [x, y, z] = t;
			const rx = x, ry = y * Math.cos(rotX) - z * Math.sin(rotX), rz = y * Math.sin(rotX) + z * Math.cos(rotX);
			x = rx * Math.cos(rotY) + rz * Math.sin(rotY);
			z = -rx * Math.sin(rotY) + rz * Math.cos(rotY);
			const scale = (z + radius) / (2 * radius) + 0.5;
			el.style.zIndex = String(Math.round(z));
			el.style.opacity = String(0.4 + 0.6 * scale);
			el.style.transform = `translate3d(${x}px, ${ry}px, ${z}px) scale(${0.6 + 0.6 * scale})`;
		});
		requestAnimationFrame(animate);
	};
	animate();
})();

// Achievements counters
(function countersInit() {
	const counters = [...$$('.counter')];
	const run = (el) => {
		const target = Number(el.dataset.target || 0);
		let n = 0; const step = Math.max(1, Math.round(target / 80));
		const tick = () => { n += step; if (n >= target) { el.textContent = target + '+'; } else { el.textContent = String(n); requestAnimationFrame(tick); } };
		tick();
	};
	const io = new IntersectionObserver((entries) => {
		entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
	}, { threshold: 0.4 });
	counters.forEach(c => io.observe(c));
})();

// Resume PDF generator (jsPDF)
(function resumeInit() {
	const btn = $('#generatePDF');
	if (!btn) return;
	btn.addEventListener('click', async () => {
		const { jsPDF } = window.jspdf || {};
		if (!jsPDF) return alert('PDF library not loaded.');
		const doc = new jsPDF({ unit: 'pt', format: 'a4' });
		const margin = 32;
		let y = margin;
		const title = 'Your Name — Resume';
		doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text(title, margin, y); y += 18;
		doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
		doc.text('Email: ahsankaemail28@gmail.com  |  GitHub: github.com/your  |  LinkedIn: linkedin.com/in/your', margin, y += 16);
		doc.setDrawColor(180); doc.line(margin, y += 6, 595 - margin, y);
		// Skills from radar labels
		const labels = ['Frontend', 'Backend', 'DevOps', 'Testing', 'UX', 'Perf'];
		doc.setFont('helvetica', 'bold'); doc.text('Skills', margin, y += 26);
		doc.setFont('helvetica', 'normal');
		labels.forEach((l, i) => doc.text(`• ${l}`, margin, y += 14));
		// Case studies optional
		if ($('#includeCaseStudies')?.checked) {
			doc.setFont('helvetica', 'bold'); doc.text('Case Studies', margin, y += 26);
			doc.setFont('helvetica', 'normal');
			$$('#case-studies .panel').forEach(p => {
				const head = p.querySelector('h3')?.textContent || '';
				const body = p.querySelector('p')?.textContent || '';
				doc.text(`${head}: ${body}`, margin, y += 14, { maxWidth: 595 - margin * 2 });
			});
		}
		// Testimonials optional
		if ($('#includeTestimonials')?.checked) {
			doc.setFont('helvetica', 'bold'); doc.text('Testimonials', margin, y += 26);
			doc.setFont('helvetica', 'normal');
			$$('#testimonials .tcard').forEach((t, idx) => {
				const tx = t.textContent?.trim() || '';
				if (idx < 3) doc.text(`“${tx}”`, margin, y += 14, { maxWidth: 595 - margin * 2 });
			});
		}
		doc.save('Resume.pdf');
	});
})();

// Visitor Wall (localStorage)
(function wallInit() {
	const form = $('#wallForm');
	const list = $('#wallList');
	const KEY = 'visitorWall';
	const read = () => JSON.parse(localStorage.getItem(KEY) || '[]');
	const write = (v) => localStorage.setItem(KEY, JSON.stringify(v));
	const render = () => {
		list.innerHTML = '';
		read().forEach((m, i) => {
			const li = document.createElement('li');
			li.innerHTML = `<strong>${m.name}</strong> ${m.role ? '· ' + m.role : ''}<br>${m.msg}`;
			li.addEventListener('dblclick', () => { // delete on dblclick
				const items = read(); items.splice(i, 1); write(items); render();
			});
			list.appendChild(li);
		});
	};
	form?.addEventListener('submit', (e) => {
		e.preventDefault();
		const name = $('#wallName').value.trim();
		const role = $('#wallRole').value.trim();
		const msg = $('#wallMessage').value.trim();
		if (!name || !msg) return;
		const items = read(); items.unshift({ name, role, msg, t: Date.now() }); write(items); render();
		form.reset();
	});
	render();
})();

// Daily Quote
(async function quoteInit() {
	try {
		const res = await fetch('https://api.quotable.io/random');
		const data = await res.json();
		$('#quote').textContent = `${data.content} — ${data.author}`;
	} catch (e) { $('#quote').textContent = '“Simplicity is the ultimate sophistication.” — L. da Vinci'; }
})();

// Contact form via EmailJS
(function contactInit() {
	const form = $('#contactForm');
	const status = $('#contactStatus');
	if (!form) return;
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		try {
			if (!window.emailjs) throw new Error('Email service not loaded');
			status.textContent = 'Sending…';
			// Configure with your service/template/user IDs
			const SERVICE_ID = 'service_xxx';
			const TEMPLATE_ID = 'template_xxx';
			const PUBLIC_KEY = 'public_xxx';
			window.emailjs.init(PUBLIC_KEY);
			await window.emailjs.send(SERVICE_ID, TEMPLATE_ID, {
				from_name: $('#cName').value,
				reply_to: $('#cEmail').value,
				message: $('#cMessage').value
			});
			status.textContent = 'Message sent!';
			form.reset();
		} catch (err) {
			status.textContent = 'Failed to send. You can email me directly: ahsankaemail28@gmail.com';
		}
	});
})();

// Smooth anchor scrolling (improves small devices usability)
(function smoothAnchors() {
	$$('a[href^="#"]').forEach(a => {
		a.addEventListener('click', (e) => {
			const href = a.getAttribute('href');
			if (!href || href.length < 2) return;
			const el = document.querySelector(href);
			if (!el) return;
			e.preventDefault();
			el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	});
})();

// Active nav link highlighting based on scroll position
(function activeNav() {
	const sections = [...$$('section[id]')];
	const links = [...$$('.nav-links a')];
	const map = new Map(sections.map(s => [s.id, links.find(l => l.getAttribute('href') === '#' + s.id)]));
	const update = () => {
		let current = sections[0]?.id;
		const fromTop = window.scrollY + 120;
		sections.forEach(sec => { if (sec.offsetTop <= fromTop) current = sec.id; });
		links.forEach(l => l?.classList.remove('active'));
		map.get(current)?.classList.add('active');
	};
	window.addEventListener('scroll', update, { passive: true });
	window.addEventListener('resize', update);
	update();
})();

// Swipe gestures for carousel (mobile)
(function carouselSwipe() {
	const track = document.querySelector('.carousel-track');
	if (!track) return;
	let startX = 0, currentX = 0, isDown = false;
	const onDown = (x) => { isDown = true; startX = x; };
	const onMove = (x) => { if (!isDown) return; currentX = x; };
	const onUp = () => {
		if (!isDown) return; isDown = false;
		const dx = currentX - startX;
		const nextBtn = document.querySelector('.carousel .next');
		const prevBtn = document.querySelector('.carousel .prev');
		if (dx < -30) nextBtn?.dispatchEvent(new Event('click')); // swipe left
		if (dx > 30) prevBtn?.dispatchEvent(new Event('click')); // swipe right
	};
	track.addEventListener('touchstart', (e) => onDown(e.touches[0].clientX), { passive: true });
	track.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
	track.addEventListener('touchend', onUp);
	track.addEventListener('mousedown', (e) => onDown(e.clientX));
	track.addEventListener('mousemove', (e) => onMove(e.clientX));
	track.addEventListener('mouseleave', onUp);
	track.addEventListener('mouseup', onUp);
})();

// Fix: recalc carousel width on fonts ready (to prevent initial misalign)
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => window.dispatchEvent(new Event('resize'))); } 

// Portfolio filters
(function portfolioFilters() {
	const btns = [...$$('.filter-btn')];
	const items = [...$$('#portfolio .masonry .masonry-item')];
	if (!btns.length) return;
	btns.forEach(btn => btn.addEventListener('click', () => {
		btns.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
		const filter = btn.dataset.filter;
		items.forEach(it => {
			const show = filter === 'all' || it.dataset.cat === filter;
			it.style.display = show ? '' : 'none';
		});
	}));
})();

// Open Source: fetch recent repos (public)
(async function fetchRepos() {
	const grid = $('#repoGrid');
	if (!grid) return;
	try {
		const USER = (PROFILE && PROFILE.links && /github\.com\/(.+)/.exec(PROFILE.links.github)?.[1]) || 'ahsan';
		const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=6`);
		if (!res.ok) throw new Error('GitHub rate limit or user not found');
		const repos = await res.json();
		if (grid.children.length === 0) grid.innerHTML = '';
		repos.forEach(r => {
			const card = document.createElement('a');
			card.href = r.html_url; card.target = '_blank'; card.rel = 'noopener';
			card.className = 'repo-card';
			card.innerHTML = `<strong>${r.name}</strong><span class="muted">${r.description || ''}</span><div class="repo-meta"><span>★ ${r.stargazers_count}</span><span>● ${r.language || 'N/A'}</span><span>↻ ${new Date(r.updated_at).toLocaleDateString()}</span></div>`;
			grid.appendChild(card);
		});
	} catch (e) {
		if (grid.children.length === 0) grid.innerHTML = '<p class="lead">Could not load repositories right now.</p>';
	}
})();

// Availability: generate .ics
(function icsDownload() {
	const btn = $('#downloadICS');
	if (!btn) return;
	btn.addEventListener('click', () => {
		const start = new Date();
		start.setDate(start.getDate() + (7 - start.getDay() + 2) % 7 + 1); // next week
		start.setHours(10, 0, 0, 0);
		const end = new Date(start.getTime() + 30 * 60000);
		const dt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
		const ics = [
			'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Portfolio//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
			'BEGIN:VEVENT',
			`DTSTART:${dt(start)}`, `DTEND:${dt(end)}`,
			'SUMMARY:Discovery Call with Your Name',
			'DESCRIPTION:Book a time: https://example.com/contact',
			'END:VEVENT', 'END:VCALENDAR'
		].join('\r\n');
		const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a'); a.href = url; a.download = 'discovery_call.ics'; a.click();
		URL.revokeObjectURL(url);
	});
})();

// Newsletter (local save demo)
(function newsletterInit() {
	const form = $('#newsletterForm');
	const status = $('#nlStatus');
	if (!form) return;
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const email = $('#nlEmail').value.trim();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = 'Enter a valid email.'; return; }
		const list = JSON.parse(localStorage.getItem('newsletter') || '[]');
		if (!list.includes(email)) list.push(email);
		localStorage.setItem('newsletter', JSON.stringify(list));
		status.textContent = 'Subscribed!';
		form.reset();
	});
})(); 

// Experience card expansion
(function experienceToggles() {
	const cards = [...$$('#experience .exp-card')];
	cards.forEach(card => {
		const btn = card.querySelector('.toggle');
		btn?.addEventListener('click', () => {
			const expanded = card.classList.toggle('expanded');
			btn.setAttribute('aria-label', expanded ? 'Collapse' : 'Expand');
			btn.textContent = expanded ? '−' : '+';
		});
	});
})();

// If planet contains an img, ensure satellite orbits around center properly after image load
(function planetLayoutFix() {
	const sat = document.querySelector('.orbit .satellite');
	const planet = document.querySelector('.orbit .planet');
	if (!sat || !planet) return;
	const resize = () => {
		const rect = planet.getBoundingClientRect();
		sat.style.transformOrigin = `${rect.width/2}px ${rect.height/2}px`;
	};
	window.addEventListener('resize', resize);
	resize();
})(); 

// CV inline viewer toggle
(function cvToggle() {
	const btn = $('#toggleCV');
	const viewer = $('#cvViewer');
	if (!btn || !viewer) return;
	btn.addEventListener('click', () => {
		const hidden = viewer.hasAttribute('hidden');
		if (hidden) viewer.removeAttribute('hidden'); else viewer.setAttribute('hidden', '');
		btn.setAttribute('aria-expanded', String(hidden));
		btn.textContent = hidden ? 'Hide CV' : 'Preview CV';
	});
})();

// Profile config (fill with your real data; can drive multiple sections)
const PROFILE = {
	name: 'Ahsan Maqsood',
	title: 'Full Stack Developer',
	location: 'Faisalabad, Pakistan',
	email: 'ahsankaemail28@gmail.com',
	links: {
		github: 'https://github.com/Ahsanmian765',
		linkedin: 'https://www.linkedin.com/in/ahsan-maqsood-537239329',
		website: 'https://ahsanmaqsood.com'
	},
	skills: ['TypeScript', 'React', 'Node', 'GSAP', 'Design Systems'],
	experience: [
		{ company: 'Acme Corp', role: 'Senior Software Engineer', time: '2021 — Present', bullets: [
			'Led platform modernization', 'Improved INP by 35%', 'Rolled out a11y-first components'
		]},
		{ company: 'FinSuite', role: 'Frontend Engineer', time: '2019 — 2021', bullets: [
			'Reduced TTI by 50%', 'Motion-led onboarding', 'Conversion +19%'
		]}
	]
};

(function applyProfile() {
	// Only update logo if explicitly allowed
	const logo = $('.logo');
	if (logo && logo.dataset.auto === 'true' && PROFILE.name) {
		logo.innerHTML = `<span>${PROFILE.name.split(' ')[0]}</span>${PROFILE.name.split(' ').slice(1).join(' ')}`;
	}
	const emailLink = document.querySelector('a[href^="mailto:"]');
	if (emailLink && PROFILE.email) emailLink.href = `mailto:${PROFILE.email}`;
})(); 
