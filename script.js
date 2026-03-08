// --- PROTECTION: Disable Selection, Copy, Right-click, Drag ---
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('copy', (e) => e.preventDefault());
document.addEventListener('cut', (e) => e.preventDefault());
document.addEventListener('dragstart', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
    // Prevent Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+U, Ctrl+S, Ctrl+P, F12
    if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'u' || e.key === 's' || e.key === 'p')) ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        e.key === 'F12'
    ) {
        e.preventDefault();
    }
});

document.addEventListener("DOMContentLoaded", () => {

    // --- Mobile Navigation Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.getElementById('main-nav');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active-menu');
            navLinks.classList.toggle('active-menu');
        });

        // Close when clicking a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active-menu');
                navLinks.classList.remove('active-menu');
            });
        });
    }

    // --- Language Switcher ---
    const langBtn = document.getElementById('lang-btn');
    const currentLangText = document.getElementById('current-lang-text');
    let currentLang = 'en';

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    function scrambleText(element, targetText) {
        let iteration = 0;
        const originalText = element.innerText;
        let interval = null;

        clearInterval(interval);

        interval = setInterval(() => {
            element.innerText = targetText
                .split("")
                .map((letter, index) => {
                    if (index < iteration) {
                        return targetText[index];
                    }
                    return letters[Math.floor(Math.random() * 36)];
                })
                .join("");

            if (iteration >= targetText.length) {
                clearInterval(interval);
            }

            iteration += 1; // Faster: 1 character per step
        }, 20); // Faster: 20ms interval
    }

    function setLanguage(lang) {
        currentLang = lang;

        let langLabel = 'English';
        if (lang === 'kn') langLabel = 'ಕನ್ನಡ';
        else if (lang === 'ml') langLabel = 'മലയാളം';

        scrambleText(currentLangText, langLabel);

        const transElements = document.querySelectorAll('[data-en][data-kn]');
        transElements.forEach(el => {
            let targetText = el.getAttribute('data-en');
            if (lang === 'kn') targetText = el.getAttribute('data-kn');
            else if (lang === 'ml') targetText = el.getAttribute('data-ml');

            if (!targetText) targetText = el.getAttribute('data-en');

            // For longer text blocks, use a simple scramble or just the effect
            if (targetText.length < 100) {
                scrambleText(el, targetText);
            } else {
                // Fade for very long text to prevent layout thrashing
                el.style.opacity = '0';
                setTimeout(() => {
                    el.innerHTML = targetText;
                    el.style.transition = 'opacity 0.15s ease'; // Faster fade
                    el.style.opacity = '1';
                }, 80); // Faster timeout
            }
        });

        if (lang === 'kn' || lang === 'ml') {
            document.documentElement.style.setProperty('--font-body', 'sans-serif');
        } else {
            document.documentElement.style.setProperty('--font-body', "'Outfit', sans-serif");
        }
    }

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            let newLang = 'en';
            if (currentLang === 'en') newLang = 'kn';
            else if (currentLang === 'kn') newLang = 'ml';
            else newLang = 'en';

            setLanguage(newLang);
        });
    }

    // --- Particles Canvas JS (Fire Embers) ---
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particlesArray = [];

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        });

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.8;
                this.speedY = -(Math.random() * 1.5 + 0.5); // float upwards
                this.opacity = Math.random() * 0.8 + 0.2;

                // Fire colors: mostly gold/orange, some red
                const rand = Math.random();
                if (rand > 0.7) this.color = `rgba(255, 233, 166, ${this.opacity})`; // bright gold
                else if (rand > 0.3) this.color = `rgba(212, 175, 55, ${this.opacity})`; // mid gold
                else this.color = `rgba(200, 50, 20, ${this.opacity})`; // ember orange
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = Math.random() * 10 + 5;
                ctx.shadowColor = this.color;
                ctx.fill();
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Wobble effect
                this.x += Math.sin(this.y * 0.05) * 0.5;

                // Reset when off screen top
                if (this.y < -10) {
                    this.y = canvas.height + 10;
                    this.x = Math.random() * canvas.width;
                }

                this.draw();
            }
        }

        function initParticles() {
            particlesArray = [];
            const numParticles = Math.min(Math.floor(window.innerWidth / 15), 100);
            for (let i = 0; i < numParticles; i++) {
                particlesArray.push(new Particle());
            }
        }

        function animateParticles() {
            requestAnimationFrame(animateParticles);
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            particlesArray.forEach(particle => {
                particle.update();
            });
        }

        initParticles();
        animateParticles();
    }

    // --- GSAP Animations (Unified Desktop/Mobile) ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Hero Reveal sequence
        gsap.fromTo('.reveal-anim',
            { opacity: 0, y: 30, filter: 'blur(5px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, stagger: 0.3, ease: 'power3.out' }
        );

        // Standard Scroll Reveal for Cards and sections
        gsap.utils.toArray('.reveal-card').forEach((el) => {
            gsap.fromTo(el,
                { opacity: 0, y: 50 },
                {
                    opacity: 1, y: 0, duration: 1.2, ease: "power3.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 85%"
                    }
                }
            );
        });

        // specific scroll reveal for staggered card items (like schedule cards)
        gsap.utils.toArray('.parchment-cards-list').forEach(list => {
            const cards = list.querySelectorAll('.card-item');
            gsap.fromTo(cards,
                { opacity: 0, x: -30 },
                {
                    opacity: 1, x: 0, duration: 0.8, stagger: 0.2, ease: "power2.out",
                    scrollTrigger: {
                        trigger: list,
                        start: "top 85%"
                    }
                }
            );
        });

        // Gallery Stagger
        gsap.utils.toArray('.gallery-grid').forEach(grid => {
            const items = grid.querySelectorAll('.gallery-item');
            gsap.fromTo(items,
                { opacity: 0, scale: 0.8 },
                {
                    opacity: 1, scale: 1, duration: 0.8, stagger: 0.15, ease: "back.out(1.7)",
                    scrollTrigger: {
                        trigger: grid,
                        start: "top 85%"
                    }
                }
            );
        });
    }

    // --- Lightbox Logic ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const captionText = document.getElementById('caption');
    const closeBtn = document.querySelector('.close-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    let currentIndex = 0;

    if (lightbox) {
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                currentIndex = index; // Use actual DOM index instead of data-index
                openLightbox(img.src);
            });
        });



        closeBtn.addEventListener('click', () => {
            lightbox.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
            }
        });

        function openLightbox(src) {
            lightbox.style.display = 'block';
            lightboxImg.src = src;
            captionText.innerHTML = ""; // Ensure caption is completely empty
        }

        window.changeImage = function (n) {
            currentIndex += n;
            if (currentIndex >= galleryItems.length) currentIndex = 0;
            if (currentIndex < 0) currentIndex = galleryItems.length - 1;

            const nextBtn = galleryItems[currentIndex];
            const nextImg = nextBtn.querySelector('img');
            lightboxImg.src = nextImg.src;
            captionText.innerHTML = ""; // Ensure caption remains empty
        };
    }
});
