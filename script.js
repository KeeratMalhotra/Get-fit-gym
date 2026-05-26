document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle (simple version for now)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        if (navLinks.style.display === 'flex') {
            navLinks.style.display = 'none';
        } else {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(10, 10, 10, 0.95)';
            navLinks.style.padding = '2rem 0';
            navLinks.style.textAlign = 'center';
        }
    });

    // Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Unobserve once animated
            }
        });
    }, observerOptions);

    // Select elements to animate
    const animatableElements = document.querySelectorAll('.feature-card, .card, .test-card, .section-title, .gallery-item, .team-card, .page-header');
    
    animatableElements.forEach(el => {
        el.classList.add('fade-up');
        observer.observe(el);
    });

    // Smooth scrolling for anchor links (handled mostly by CSS, but JS ensures offset for fixed nav)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });

                // Close mobile menu if open
                if (window.innerWidth <= 768) {
                    navLinks.style.display = 'none';
                }
            }
        });
    });

    // --- COMMUNITY SCROLL VIDEO LOGIC ---
    const canvas = document.getElementById('burst-canvas');
    if (canvas) {
        const context = canvas.getContext('2d');
        const frameCount = 23;
        const currentFrame = index => (
            `images/Community/Burstshot/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
        );

        const images = [];
        let imagesLoaded = 0;
        
        // Hide loading overlay once done
        const loadingOverlay = document.getElementById('loading-overlay');

        // Preload all frames
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === frameCount) {
                    loadingOverlay.style.display = 'none';
                    drawFrame(1); // Draw first frame
                }
            };
            images.push(img);
        }

        // Draw image onto canvas properly sized
        function drawFrame(index) {
            if (!images[index - 1]) return;
            const img = images[index - 1];
            
            // Set canvas size to screen
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            
            // Calculate scale to cover canvas (like object-fit: cover)
            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            const y = (canvas.height / 2) - (img.height / 2) * scale;
            
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, x, y, img.width * scale, img.height * scale);
        }

        // Update canvas on scroll
        const scrollContainer = document.getElementById('scroll-container');
        const scrollSteps = document.querySelectorAll('.scroll-step');
        
        window.addEventListener('scroll', () => {
            // Check if we are in the scroll container
            const rect = scrollContainer.getBoundingClientRect();
            
            // If the container is above the bottom of the viewport and below the top of the viewport
            if (rect.top <= window.innerHeight && rect.bottom >= 0) {
                // Calculate scroll fraction (0 at top of container, 1 at bottom)
                // We use rect.top which goes negative as we scroll down
                const scrollProgress = -rect.top / (rect.height - window.innerHeight);
                
                // Clamp between 0 and 1
                const clampedProgress = Math.min(Math.max(scrollProgress, 0), 1);
                
                // Calculate which frame to show
                const frameIndex = Math.min(
                    frameCount,
                    Math.max(1, Math.ceil(clampedProgress * frameCount))
                );
                
                if (imagesLoaded === frameCount) {
                    drawFrame(frameIndex);
                    
                    // Animate the text overlays
                    scrollSteps.forEach((step, index) => {
                        const stepStart = (index) / (scrollSteps.length);
                        const stepEnd = (index + 1) / (scrollSteps.length);
                        
                        if (clampedProgress >= stepStart - 0.1 && clampedProgress <= stepEnd + 0.1) {
                            step.classList.add('active');
                        } else {
                            step.classList.remove('active');
                        }
                    });
                }
            }
        });

        // Handle resize to redraw canvas
        window.addEventListener('resize', () => {
            if (imagesLoaded === frameCount) {
                // Redraw current frame to fix scaling
                const rect = scrollContainer.getBoundingClientRect();
                const scrollProgress = -rect.top / (rect.height - window.innerHeight);
                const clampedProgress = Math.min(Math.max(scrollProgress, 0), 1);
                const frameIndex = Math.min(frameCount, Math.max(1, Math.ceil(clampedProgress * frameCount)));
                drawFrame(frameIndex);
            }
        });
    }
});
