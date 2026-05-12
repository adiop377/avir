document.addEventListener('DOMContentLoaded', () => {

    // Audio elements
    const bootSound = document.getElementById('boot-sound');
    const bgMusic = document.getElementById('bg-music');
    const unlockSound = document.getElementById('unlock-sound');
    const beamSound = document.getElementById('beam-sound');

    // State
    let orbsCollected = 0;
    const totalOrbs = 4;

    // Memory Data
    const memories = {
        1: { img: 'couple.png', title: 'The Spark', desc: 'That random Discord interaction... little did I know you would become my whole world.' },
        2: { img: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=800', title: 'The Bond', desc: 'Late-night calls, listening to songs together, and sharing every small detail of our days.' },
        3: { img: 'https://images.unsplash.com/photo-1530103043960-ef38714abb15?q=80&w=800', title: 'The Distance', desc: 'Miles apart while you are at the hostel, yet you are the closest person to my heart.' },
        4: { img: 'holding-hands.png', title: 'The Promise', desc: 'No matter the distance, my hand is always holding yours. Waiting for the day I can finally hold it for real.' }
    };

    // --- PARALLAX EFFECT ---
    const starfield = document.getElementById('starfield');
    const nebulaBg = document.querySelector('.nebula-bg');
    const orbsContainer = document.getElementById('orbs-container');

    window.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth / 2 - e.pageX) / 50;
        const y = (window.innerHeight / 2 - e.pageY) / 50;

        starfield.style.transform = `translate(${x}px, ${y}px)`;
        nebulaBg.style.transform = `translate(${x * 1.5}px, ${y * 1.5}px)`;
        orbsContainer.style.transform = `translate(${x * -0.5}px, ${y * -0.5}px)`;
    });

    // --- STAGE 1: Terminal Boot Sequence ---
    const typewriterText = document.getElementById('typewriter-text');
    const bypassBtn = document.getElementById('bypass-btn');
    const terminalScreen = document.getElementById('terminal-screen');
    const universeScreen = document.getElementById('universe-screen');

    const lines = [
        "Hey you...",
        "I wanted to make something special for today.",
        "A place where all our memories live.",
        "A little universe just for us.",
        "Are you ready to see it?",
        "Because this is just the beginning...",
        "I love you."
    ];

    let lineIndex = 0;
    let charIndex = 0;

    function typeWriter() {
        if (lineIndex < lines.length) {
            if (charIndex === 0 && lineIndex === 0) {
                // Remove boot sound for romantic intro
            }

            if (charIndex < lines[lineIndex].length) {
                typewriterText.innerHTML += lines[lineIndex].charAt(charIndex);
                charIndex++;
                setTimeout(typeWriter, 50); // Slower typing speed for romantic feel
            } else {
                typewriterText.innerHTML += "<br>";
                lineIndex++;
                charIndex = 0;
                setTimeout(typeWriter, 1200); // Longer delay between romantic lines
            }
        } else {
            // Show the button after the typing is fully done
            bypassBtn.classList.remove('hidden');
        }
    }

    setTimeout(typeWriter, 1000);

    bypassBtn.addEventListener('click', triggerGlitch);

    function triggerGlitch() {
        terminalScreen.classList.add('glitch-anim');
        setTimeout(() => {
            terminalScreen.classList.remove('active');
            universeScreen.classList.add('active');
            initUniverse();
        }, 1500);
    }


    // --- STAGE 2: The Universe (Canvas Stars) ---
    function initUniverse() {
        const canvas = document.getElementById('starfield');
        const ctx = canvas.getContext('2d');
        let width, height;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        const stars = [];
        for (let i = 0; i < 200; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.5,
                vx: Math.floor(Math.random() * 50) - 25,
                vy: Math.floor(Math.random() * 50) - 25
            });
        }

        function drawStars() {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = '#fff';
            
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                s.x += s.vx / 100;
                s.y += s.vy / 100;
                
                if (s.x < 0 || s.x > width) s.vx = -s.vx;
                if (s.y < 0 || s.y > height) s.vy = -s.vy;

                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, 2 * Math.PI);
                ctx.fill();
            }
            requestAnimationFrame(drawStars);
        }
        drawStars();

        bgMusic.volume = 0.3;
        bgMusic.play().catch(e => console.log("Audio play blocked", e));
    }

    // --- Interaction: Orbs and Modals ---
    const orbs = document.querySelectorAll('.orb');
    const modal = document.getElementById('memory-modal');
    const closeBtn = document.querySelector('.close-btn');
    const finalCore = document.getElementById('final-core-container');
    const coreLabel = document.querySelector('.core-label');
    const beamLayer = document.getElementById('beam-layer');

    function drawBeam(orbElement) {
        const rect = orbElement.getBoundingClientRect();
        const orbX = rect.left + rect.width / 2;
        const orbY = rect.top + rect.height / 2;
        
        const coreX = window.innerWidth / 2;
        const coreY = window.innerHeight / 2;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', orbX);
        line.setAttribute('y1', orbY);
        line.setAttribute('x2', coreX);
        line.setAttribute('y2', coreY);
        line.setAttribute('class', 'beam-line');
        
        beamLayer.appendChild(line);
        try { beamSound.play(); } catch(e){}
    }

    orbs.forEach(orb => {
        orb.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const data = memories[id];

            document.getElementById('modal-img').src = data.img;
            document.getElementById('modal-title').textContent = data.title;
            document.getElementById('modal-desc').textContent = data.desc;
            modal.classList.remove('hidden');

            if (!this.classList.contains('collected')) {
                this.classList.add('collected');
                orbsCollected++;
                try { unlockSound.play(); } catch(e){}
                
                // Draw energy beam to core
                drawBeam(this);
                
                coreLabel.textContent = `LOCKED (${orbsCollected}/${totalOrbs})`;

                if (orbsCollected === totalOrbs) {
                    unlockFinalCore();
                }
            }
        });
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // --- STAGE 3: Final Core Unlock ---
    function unlockFinalCore() {
        setTimeout(() => {
            coreLabel.textContent = "READY. CLICK TO OPEN.";
            finalCore.classList.remove('locked');
            finalCore.classList.add('unlocked');
            
            // Core starts pulsing faster
            finalCore.style.transform = 'translate(-50%, -50%) scale(1.1)';

            finalCore.addEventListener('click', triggerFinale);
        }, 1500); // Wait a bit for the last laser to finish
    }

    function triggerFinale() {
        const finaleScreen = document.getElementById('finale-screen');
        
        universeScreen.classList.remove('active');
        finaleScreen.classList.add('active');

        bgMusic.volume = 0.8;

        const duration = 15 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min, max) { return Math.random() * (max - min) + min; }

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    }

    // --- Slideshow Logic ---
    let slideIndex = 0;
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('dots-container');

    if (slides.length > 0) {
        // Create dots
        slides.forEach((_, i) => {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => showSlide(i));
            dotsContainer.appendChild(dot);
        });

        document.getElementById('prev-slide').addEventListener('click', () => showSlide(slideIndex - 1));
        document.getElementById('next-slide').addEventListener('click', () => showSlide(slideIndex + 1));

        // Auto slide
        setInterval(() => {
            showSlide(slideIndex + 1);
        }, 5000);
    }

    function showSlide(index) {
        if (slides.length === 0) return;
        const dots = document.querySelectorAll('.dot');
        
        slides[slideIndex].classList.remove('active');
        if(dots[slideIndex]) dots[slideIndex].classList.remove('active');

        slideIndex = index;
        if (slideIndex >= slides.length) slideIndex = 0;
        if (slideIndex < 0) slideIndex = slides.length - 1;

        slides[slideIndex].classList.add('active');
        if(dots[slideIndex]) dots[slideIndex].classList.add('active');
    }

    // --- Cake Cutting Logic ---
    const cake = document.getElementById('cake');
    if (cake) {
        cake.addEventListener('click', function() {
            if (!this.classList.contains('cut')) {
                this.classList.add('cut');
                
                // Play unlock sound or another effect
                try { unlockSound.play(); } catch(e){}

                // Trigger confetti blast from the cake center
                const rect = this.getBoundingClientRect();
                const x = (rect.left + rect.width / 2) / window.innerWidth;
                const y = (rect.top + rect.height / 2) / window.innerHeight;

                setTimeout(() => {
                    confetti({
                        particleCount: 150,
                        spread: 100,
                        origin: { x: x, y: y },
                        colors: ['#ff007f', '#00f3ff', '#9d00ff', '#ffffff']
                    });

                    // Reveal post-cake content
                    const postContent = document.getElementById('post-cake-content');
                    if (postContent) {
                        postContent.classList.add('revealed');
                        setTimeout(() => {
                            postContent.scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    }

                }, 500); // Wait for knife to hit
            }
        });
    }

});


