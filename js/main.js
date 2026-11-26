/* ========================================
   MAIN JAVASCRIPT - CLÍNICA VETERINÁRIA 4 PATAS
   ======================================== */

(function() {
    'use strict';

    // ========================================
    // DOM ELEMENTS
    // ========================================

    const header = document.getElementById('header');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const heroScroll = document.querySelector('.hero-scroll');

    // Testimonials
    const testimonialTrack = document.getElementById('testimonialTrack');
    const prevBtn = document.getElementById('prevTestimonial');
    const nextBtn = document.getElementById('nextTestimonial');
    const sliderDots = document.getElementById('sliderDots');
    const testimonialCards = document.querySelectorAll('.testimonial-card');

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const galleryItems = document.querySelectorAll('.gallery-item');

    // State
    let currentTestimonial = 0;
    let currentLightboxIndex = 0;
    let lightboxImages = [];
    let isScrolling = false;

    // ========================================
    // INITIALIZATION
    // ========================================

    document.addEventListener('DOMContentLoaded', function() {
        initHeaderScroll();
        initMobileMenu();
        initSmoothScroll();
        initTestimonialsSlider();
        initLightbox();
        initScrollAnimations();
        initParallaxEffects();
        initCounterAnimation();
    });

    // ========================================
    // HEADER SCROLL EFFECT
    // ========================================

    function initHeaderScroll() {
        let lastScrollY = window.scrollY;
        let ticking = false;

        function updateHeader() {
            const scrollY = window.scrollY;

            if (scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Hide/show header on scroll (optional)
            if (scrollY > lastScrollY && scrollY > 200) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }

            lastScrollY = scrollY;
            ticking = false;
        }

        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(updateHeader);
                ticking = true;
            }
        }, { passive: true });
    }

    // ========================================
    // MOBILE MENU
    // ========================================

    function initMobileMenu() {
        if (!hamburger || !navMenu) return;

        hamburger.addEventListener('click', toggleMenu);
        hamburger.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleMenu();
            }
        });

        // Close menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
                closeMenu();
            }
        });

        // Close menu on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeMenu();
        });

        function toggleMenu() {
            const isOpen = navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        }

        function closeMenu() {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }
    }

    // ========================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ========================================

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    const headerHeight = header.offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without scrolling
                    history.pushState(null, null, targetId);
                }
            });
        });

        // Hero scroll indicator
        if (heroScroll) {
            heroScroll.addEventListener('click', function() {
                const aboutSection = document.getElementById('sobre');
                if (aboutSection) {
                    const headerHeight = header.offsetHeight;
                    const targetPosition = aboutSection.getBoundingClientRect().top + window.scrollY - headerHeight;
                    window.scrollTo({ top: targetPosition, behavior: 'smooth' });
                }
            });
        }
    }

    // ========================================
    // TESTIMONIALS SLIDER
    // ========================================

    function initTestimonialsSlider() {
        if (!testimonialTrack || testimonialCards.length === 0) return;

        // Create dots
        testimonialCards.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.className = 'slider-dot' + (index === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Ir para depoimento ${index + 1}`);
            dot.addEventListener('click', () => goToTestimonial(index));
            sliderDots.appendChild(dot);
        });

        const dots = sliderDots.querySelectorAll('.slider-dot');

        // Navigation buttons
        prevBtn.addEventListener('click', prevTestimonial);
        nextBtn.addEventListener('click', nextTestimonial);

        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowLeft') prevTestimonial();
            if (e.key === 'ArrowRight') nextTestimonial();
        });

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        testimonialTrack.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        testimonialTrack.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) nextTestimonial();
                else prevTestimonial();
            }
        }

        function updateSlider() {
            const translateX = -currentTestimonial * 100;
            testimonialTrack.style.transform = `translateX(${translateX}%)`;

            // Update dots
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentTestimonial);
            });

            // Update button states
            prevBtn.disabled = currentTestimonial === 0;
            nextBtn.disabled = currentTestimonial === testimonialCards.length - 1;
        }

        function goToTestimonial(index) {
            if (index >= 0 && index < testimonialCards.length) {
                currentTestimonial = index;
                updateSlider();
            }
        }

        function prevTestimonial() {
            if (currentTestimonial > 0) {
                currentTestimonial--;
                updateSlider();
            }
        }

        function nextTestimonial() {
            if (currentTestimonial < testimonialCards.length - 1) {
                currentTestimonial++;
                updateSlider();
            }
        }

        // Auto-play (optional)
        let autoPlayInterval;

        function startAutoPlay() {
            autoPlayInterval = setInterval(() => {
                if (currentTestimonial < testimonialCards.length - 1) {
                    nextTestimonial();
                } else {
                    currentTestimonial = 0;
                    updateSlider();
                }
            }, 5000);
        }

        function stopAutoPlay() {
            clearInterval(autoPlayInterval);
        }

        // Start auto-play
        startAutoPlay();

        // Pause on hover
        testimonialTrack.addEventListener('mouseenter', stopAutoPlay);
        testimonialTrack.addEventListener('mouseleave', startAutoPlay);

        // Initial update
        updateSlider();
    }

    // ========================================
    // LIGHTBOX GALLERY
    // ========================================

    function initLightbox() {
        if (!lightbox || galleryItems.length === 0) return;

        // Collect gallery images
        galleryItems.forEach((item, index) => {
            const img = item.querySelector('img');
            const caption = item.querySelector('figcaption span');

            if (img) {
                lightboxImages.push({
                    src: img.src,
                    alt: img.alt,
                    caption: caption ? caption.textContent : ''
                });

                item.addEventListener('click', () => openLightbox(index));
                item.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openLightbox(index);
                    }
                });
                // Make gallery items focusable
                item.setAttribute('tabindex', '0');
                item.setAttribute('role', 'button');
                item.setAttribute('aria-label', `Ampliar imagem: ${caption ? caption.textContent : 'Imagem da galeria'}`);
            }
        });

        // Lightbox controls
        lightboxClose.addEventListener('click', closeLightbox);
        lightboxPrev.addEventListener('click', prevLightboxImage);
        lightboxNext.addEventListener('click', nextLightboxImage);

        // Close on background click
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) closeLightbox();
        });

        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (!lightbox.classList.contains('active')) return;

            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') prevLightboxImage();
            if (e.key === 'ArrowRight') nextLightboxImage();
        });

        function openLightbox(index) {
            currentLightboxIndex = index;
            updateLightbox();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            // Focus trap
            lightboxClose.focus();
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }

        function updateLightbox() {
            const imageData = lightboxImages[currentLightboxIndex];
            if (imageData) {
                lightboxImage.src = imageData.src;
                lightboxImage.alt = imageData.alt;
                lightboxCaption.textContent = imageData.caption;
            }

            // Update nav button states
            lightboxPrev.disabled = currentLightboxIndex === 0;
            lightboxNext.disabled = currentLightboxIndex === lightboxImages.length - 1;
        }

        function prevLightboxImage() {
            if (currentLightboxIndex > 0) {
                currentLightboxIndex--;
                updateLightbox();
            }
        }

        function nextLightboxImage() {
            if (currentLightboxIndex < lightboxImages.length - 1) {
                currentLightboxIndex++;
                updateLightbox();
            }
        }
    }

    // ========================================
    // SCROLL ANIMATIONS (IntersectionObserver)
    // ========================================

    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll('[data-aos]');

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const delay = entry.target.dataset.aosDelay || 0;
                        setTimeout(() => {
                            entry.target.classList.add('aos-animate');
                        }, delay);
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            animatedElements.forEach(el => observer.observe(el));
        } else {
            // Fallback for browsers without IntersectionObserver
            animatedElements.forEach(el => el.classList.add('aos-animate'));
        }
    }

    // ========================================
    // PARALLAX EFFECTS
    // ========================================

    function initParallaxEffects() {
        const shapes = document.querySelectorAll('.shape');
        const paws = document.querySelectorAll('.paw');
        const heroImageWrapper = document.querySelector('.hero-img-wrapper');

        if (shapes.length === 0 && paws.length === 0 && !heroImageWrapper) return;

        let ticking = false;

        function updateParallax() {
            const scrollY = window.scrollY;
            const heroSection = document.querySelector('.hero');
            if (!heroSection) return;

            const heroHeight = heroSection.offsetHeight;
            const progress = Math.min(scrollY / heroHeight, 1);

            // Parallax shapes
            shapes.forEach((shape, index) => {
                const speed = 0.1 + (index * 0.05);
                const y = scrollY * speed;
                shape.style.transform = `translate3d(0, ${y}px, 0)`;
            });

            // Parallax paws
            paws.forEach((paw, index) => {
                const speed = 0.05 + (index * 0.02);
                const y = scrollY * speed;
                const rotation = scrollY * 0.02;
                paw.style.transform = `translate3d(0, ${y}px, 0) rotate(${rotation}deg)`;
            });

            // Hero image parallax
            if (heroImageWrapper) {
                const y = scrollY * 0.3;
                heroImageWrapper.style.transform = `translate3d(0, ${y}px, 0)`;
            }

            ticking = false;
        }

        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }

    // ========================================
    // COUNTER ANIMATION
    // ========================================

    function initCounterAnimation() {
        const statNumbers = document.querySelectorAll('.stat-number');

        if ('IntersectionObserver' in window && statNumbers.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            statNumbers.forEach(el => observer.observe(el));
        }
    }

    function animateCounter(element) {
        const target = element.textContent;
        const isDecimal = target.includes(',');
        const targetNumber = parseFloat(target.replace(',', '.').replace('+', ''));
        const suffix = target.includes('+') ? '+' : '';
        const duration = 2000;
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutCubic(progress);
            const current = targetNumber * easedProgress;

            if (isDecimal) {
                element.textContent = current.toFixed(1).replace('.', ',') + suffix;
            } else {
                element.textContent = Math.floor(current) + suffix;
            }

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target;
            }
        }

        function easeOutCubic(t) {
            return 1 - Math.pow(1 - t, 3);
        }

        requestAnimationFrame(updateCounter);
    }

    // ========================================
    // UTILITY FUNCTIONS
    // ========================================

    // Debounce function
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    // Throttle function
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // ========================================
    // LAZY LOADING IMAGES (fallback)
    // ========================================

    if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading supported
        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            img.loading = 'lazy';
        });
    } else {
        // Fallback for older browsers
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.removeAttribute('loading');
                        imageObserver.unobserve(img);
                    }
                });
            });
            lazyImages.forEach(img => imageObserver.observe(img));
        }
    }

    // ========================================
    // FORM VALIDATION (if forms added later)
    // ========================================

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validatePhone(phone) {
        const re = /^\+?[1-9]\d{1,14}$/;
        return re.test(phone.replace(/\D/g, ''));
    }

    // ========================================
    // PERFORMANCE MONITORING
    // ========================================

    // Log performance metrics in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.addEventListener('load', function() {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                if (perfData) {
                    console.log('[Performance] Page Load:', {
                        'DNS Lookup': perfData.domainLookupEnd - perfData.domainLookupStart,
                        'TCP Connection': perfData.connectEnd - perfData.connectStart,
                        'Request': perfData.responseStart - perfData.requestStart,
                        'Response': perfData.responseEnd - perfData.responseStart,
                        'DOM Processing': perfData.domComplete - perfData.domLoading,
                        'Total Load Time': perfData.loadEventEnd - perfData.fetchStart
                    });
                }
            }, 0);
        });
    }

})();