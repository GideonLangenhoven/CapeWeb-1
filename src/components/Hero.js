import React, { useEffect, useRef } from 'react';
import Typed from 'typed.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function Hero() {
  const heroRef = useRef(null);
  const leftPartRef = useRef(null);

  useEffect(() => {
    // Initialize Typed.js
    const typed = new Typed('.text', {
      strings: ['sell 24/7.', 'book meetings.', 'qualify leads.', 'handle support.', 'sync to CRMs.'],
      typeSpeed: 55,
      backSpeed: 25,
      backDelay: 1400,
      startDelay: 250,
      smartBackspace: true,
      loop: true
    });

    // GSAP animations for hero elements
    gsap.fromTo('.left-part h1',
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out', clearProps: 'all' }
    );

    gsap.fromTo('.cta-buttons',
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, delay: 0.6, ease: 'power3.out', clearProps: 'all' }
    );

    // Interactive Bubble Logic
    const interBubble = document.querySelector('.interactive');
    let curX = 0;
    let curY = 0;
    let tgX = 0;
    let tgY = 0;
    let animationFrameId;

    function move() {
      curX += (tgX - curX) / 20;
      curY += (tgY - curY) / 20;
      if (interBubble) {
        interBubble.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
      }
      animationFrameId = requestAnimationFrame(move);
    }

    const handleMouseMove = (event) => {
      tgX = event.clientX;
      tgY = event.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);
    move();

    // Activate the gradient on hover (desktop) OR as soon as the user starts
    // scrolling down (mobile + desktop). Once active, it stays active.
    const activateGradient = () => {
      if (heroRef.current) heroRef.current.classList.add('gradient-active');
    };

    const hero = heroRef.current;
    const leftPart = leftPartRef.current;
    if (hero) {
      hero.addEventListener('pointerenter', activateGradient);
    }
    if (leftPart) {
      leftPart.addEventListener('mouseenter', activateGradient);
    }

    // Scroll trigger — any downscroll past 20px activates the gradient.
    // Listens on both window (native) and the locomotive scroll container
    // (smooth scroll) so it fires regardless of which scroller is driving.
    let isActive = false;
    const onScroll = () => {
      if (isActive) return;
      const scrollContainer = document.querySelector('.scroll-container');
      const y = scrollContainer?.scrollTop || window.scrollY || window.pageYOffset || 0;
      // Locomotive translates the container with transform; read that too.
      let locoY = 0;
      if (scrollContainer) {
        const transform = window.getComputedStyle(scrollContainer).transform;
        const match = transform && transform.match(/matrix.*\((.+)\)/);
        if (match) {
          const parts = match[1].split(',').map((n) => parseFloat(n));
          locoY = Math.abs(parts[parts.length - 1] || 0);
        }
      }
      if (y > 20 || locoY > 20) {
        isActive = true;
        activateGradient();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('touchmove', onTouchMove);
      }
    };
    const onWheel = () => onScroll();
    const onTouchMove = () => onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    // Poll the locomotive container transform for the first 5s so we still
    // catch the activation even if its scroll events haven't wired up.
    const pollIntervalId = setInterval(onScroll, 120);
    setTimeout(() => clearInterval(pollIntervalId), 5000);

    let scrollAnimation = null;

    return () => {
      typed.destroy();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
      clearInterval(pollIntervalId);
      cancelAnimationFrame(animationFrameId);
      if (hero) {
        hero.removeEventListener('pointerenter', activateGradient);
      }
      if (leftPart) {
        leftPart.removeEventListener('mouseenter', activateGradient);
      }
      if (scrollAnimation?.scrollTrigger) {
        scrollAnimation.scrollTrigger.kill();
      }
    };
  }, []);

  return (
    <section className="hero-container" data-scroll-section ref={heroRef}>
      <div className="gradient-bg">
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
              <feBlend in="SourceGraphic" in2="goo" />
            </filter>
          </defs>
        </svg>
        <div className="gradients-container">
          <div className="g1"></div>
          <div className="g2"></div>
          <div className="g3"></div>
          <div className="g4"></div>
          <div className="g5"></div>
          <div className="interactive"></div>
        </div>
      </div>

      <div className="hero-content">
        <div className="left-part" ref={leftPartRef}>
          <h1>
            <span>Websites that</span>
            <br />
            <span className="text"></span>
          </h1>
          <div className="cta-buttons">
            <a href="https://calendly.com/capeweb/discovery-call" className="btn btn-primary" target="_blank" rel="noopener noreferrer">Book a Discovery Call</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
