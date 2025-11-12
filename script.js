// Utility: select helpers
const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

// Theme toggle functionality
(function themeToggle() {
	const themeToggleBtn = $('.theme-toggle');
	const themeIcon = $('.theme-icon');
	if (!themeToggleBtn || !themeIcon) return;

	// Get saved theme or default to dark
	const savedTheme = localStorage.getItem('theme') || 'dark';
	const html = document.documentElement;
	
	// Apply saved theme
	html.setAttribute('data-theme', savedTheme);
	updateThemeIcon(savedTheme);

	// Toggle theme on button click
	themeToggleBtn.addEventListener('click', () => {
		const currentTheme = html.getAttribute('data-theme') || 'dark';
		const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
		html.setAttribute('data-theme', newTheme);
		localStorage.setItem('theme', newTheme);
		updateThemeIcon(newTheme);
	});

	function updateThemeIcon(theme) {
		themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
	}
})();

// Set dynamic year in footer
(function setYear() {
	const y = new Date().getFullYear();
	const node = document.getElementById('year');
	if (node) node.textContent = String(y);
})();

// Mobile nav toggle
(function mobileNav() {
	const toggle = $('.nav-toggle');
	const menu = $('#primary-menu');
	if (!toggle || !menu) return;
	const onToggle = () => {
		const expanded = toggle.getAttribute('aria-expanded') === 'true';
		toggle.setAttribute('aria-expanded', String(!expanded));
		menu.classList.toggle('open', !expanded);
	};
	toggle.addEventListener('click', onToggle);
	$$('.nav-link', menu).forEach(link => link.addEventListener('click', () => {
		menu.classList.remove('open');
		toggle.setAttribute('aria-expanded', 'false');
	}));
})();

// Smooth scroll for nav links with scrollIntoView
(function smoothScroll() {
	const header = document.querySelector('.site-header');
	const headerHeight = header ? header.offsetHeight : 0;
	$$('a.nav-link').forEach(link => {
		link.addEventListener('click', (e) => {
			const href = link.getAttribute('href');
			if (!href || !href.startsWith('#')) return;
			e.preventDefault();
			const target = document.querySelector(href);
			if (!target) return;
			// Use native smooth scroll but adjust for header by using scroll-margin-top via CSS
			target.scrollIntoView({ behavior: 'smooth', block: 'start' });
			// If the browser doesn't highlight on hash change automatically, push the hash for accessibility
			history.pushState(null, '', href);
		});
	});
})();

// Scroll spy: highlight active nav link
(function scrollSpy() {
	const sections = $$('main section[id]');
	const linkById = new Map($$('a.nav-link').map(a => [a.getAttribute('href')?.slice(1), a]));
	if (sections.length === 0 || linkById.size === 0) return;

	const observer = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			const id = entry.target.getAttribute('id');
			if (!id) return;
			const link = linkById.get(id);
			if (!link) return;
			if (entry.isIntersecting) {
				$$('a.nav-link').forEach(l => l.classList.remove('active'));
				link.classList.add('active');
			}
		});
	}, { rootMargin: '-50% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });

	sections.forEach(section => observer.observe(section));
})();

// Reveal on scroll
(function revealOnScroll() {
	const nodes = $$('.reveal');
	if (nodes.length === 0) return;
	const io = new IntersectionObserver((entries, obs) => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				entry.target.classList.add('visible');
				obs.unobserve(entry.target);
			}
		});
	}, { threshold: 0.15 });
	nodes.forEach(n => io.observe(n));
})();

// Contact form submission via AJAX to FormSubmit
(function handleContactForm() {
	const form = document.getElementById('contact-form');
	const status = document.getElementById('form-status');
	if (!form) return;

	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		status && (status.textContent = 'Sending...');

		const formData = new FormData(form);
		try {
			const res = await fetch(form.getAttribute('action') || '', {
				method: 'POST',
				headers: { 'Accept': 'application/json' },
				body: formData
			});
			if (res.ok) {
				status && (status.textContent = 'Thank you for your message! I\'ll get back to you as soon as possible.');
				status && status.classList.remove('error');
				status && status.classList.add('success');
				form.reset();
			} else {
				const data = await res.json().catch(() => ({}));
				throw new Error(data?.message || 'Failed to send message.');
			}
		} catch (err) {
			status && (status.textContent = err?.message || 'Something went wrong. Please try again.');
			status && status.classList.remove('success');
			status && status.classList.add('error');
		}
	});
})();

