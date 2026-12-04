
document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle?.querySelector('i');
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    const header = document.querySelector('header');

    // Theme: saved preference first, then device preference.
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const setThemeIcon = () => {
        if (!themeIcon) return;
        themeIcon.classList.toggle('fa-sun', html.classList.contains('dark'));
        themeIcon.classList.toggle('fa-moon', !html.classList.contains('dark'));
    };
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) html.classList.add('dark');
    else html.classList.remove('dark');
    setThemeIcon();

    themeToggle?.addEventListener('click', () => {
        html.classList.toggle('dark');
        localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
        setThemeIcon();
    });

    // Mobile navigation.
    const closeMenu = () => {
        nav?.classList.remove('nav-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
        menuToggle?.classList.remove('is-active');
    };
    menuToggle?.setAttribute('aria-label', 'Buka menu navigasi');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.addEventListener('click', () => {
        const opened = nav?.classList.toggle('nav-open');
        menuToggle.setAttribute('aria-expanded', String(Boolean(opened)));
        menuToggle.classList.toggle('is-active', Boolean(opened));
    });
    nav?.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
    });

    // Header elevation after scrolling.
    const updateHeader = () => header?.classList.toggle('header-scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    // Section reveal animation, activated only when JS is available.
    const sections = document.querySelectorAll('main section, body > section');
    sections.forEach(section => section.classList.add('section-reveal'));
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('section-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        sections.forEach(section => revealObserver.observe(section));
    } else {
        sections.forEach(section => section.classList.add('section-visible'));
    }

    // Highlight the navigation item for the section currently in view.
    const navLinks = [...(nav?.querySelectorAll('a[href^="#"]') || [])];
    const sectionTargets = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    if ('IntersectionObserver' in window && sectionTargets.length) {
        const activeObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                navLinks.forEach(link => {
                    const active = link.getAttribute('href') === `#${entry.target.id}`;
                    link.classList.toggle('nav-active', active);
                    if (active) link.setAttribute('aria-current', 'page');
                    else link.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        sectionTargets.forEach(section => activeObserver.observe(section));
    }

    // Typewriter text below the hero heading.
    const texts = [
        'Frontend Developer',
        'Web Developer',
        'UI/UX Designer',
        'Creative Programmer',
        'Student & Programmer'
    ];
    const rotatingText = document.getElementById('rotating-text');
    if (rotatingText) {
        let textIndex = 0, charIndex = 0, deleting = false;
        const type = () => {
            const current = texts[textIndex];
            rotatingText.textContent = current.slice(0, charIndex);
            if (!deleting && charIndex < current.length) {
                charIndex++;
                setTimeout(type, 85);
            } else if (!deleting) {
                deleting = true;
                setTimeout(type, 1400);
            } else if (charIndex > 0) {
                charIndex--;
                setTimeout(type, 42);
            } else {
                deleting = false;
                textIndex = (textIndex + 1) % texts.length;
                setTimeout(type, 300);
            }
        };
        type();
    }
});
// --- FUNGSI KIRIM PESAN KE EMAIL (WEB3FORMS) ---
document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault(); // Mencegah halaman reload

            // Ubah teks tombol jadi loading
            const originalText = submitBtn.innerText;
            submitBtn.innerText = "Sedang Mengirim...";
            submitBtn.disabled = true;

            // Ambil semua data dari form
            const formData = new FormData(form);
            // Ubah ke format JSON (dibutuhkan Web3Forms)
            const object = Object.fromEntries(formData);
            const json = JSON.stringify(object);

            // Kirim data ke server Web3Forms
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: json
            })
            .then(async (response) => {
                let json = await response.json();
                if (response.status == 200) {
                    // Jika berhasil
                    alert("✅ Pesan Anda berhasil dikirim! Saya akan segera membalasnya.");
                    form.reset(); // Kosongkan form
                } else {
                    // Jika gagal dari server
                    console.log(response);
                    alert("❌ Gagal mengirim: " + json.message);
                }
            })
            .catch(error => {
                // Jika error jaringan
                console.log(error);
                alert("⚠️ Terjadi kesalahan koneksi internet.");
            })
            .finally(() => {
                // Kembalikan tombol seperti semula
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            });
        });
    }
});