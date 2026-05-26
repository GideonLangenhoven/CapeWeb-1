import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

/**
 * CookieConsent Component
 *
 * POPIA-compliant cookie consent overlay shown on first visit.
 * Once the user makes a choice, consent is stored in localStorage
 * and the overlay never renders again.
 */
export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!show) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [show]);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    localStorage.setItem('cookieConsentDate', new Date().toISOString());
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    localStorage.setItem('cookieConsentDate', new Date().toISOString());
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      className="cookie-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Cookie consent"
      aria-describedby="cookie-description"
    >
      <div className="cookie-overlay__backdrop" aria-hidden="true" />
      <div className="cookie-overlay__card">
        <div className="cookie-overlay__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="8.5" cy="13" r="1" fill="currentColor" />
            <circle cx="13" cy="16.5" r="1" fill="currentColor" />
            <circle cx="15.5" cy="11" r="1" fill="currentColor" />
            <circle cx="10" cy="8" r="1" fill="currentColor" />
          </svg>
        </div>
        <h2 className="cookie-overlay__title">We value your privacy</h2>
        <p id="cookie-description" className="cookie-overlay__description">
          We use cookies to improve your experience and to show you relevant content.
          By clicking <strong>Accept</strong>, you consent to our use of cookies.{' '}
          <a href="/privacy" className="cookie-overlay__link">
            Learn more
          </a>
        </p>
        <div className="cookie-overlay__actions">
          <Button
            variant="secondary"
            size="md"
            onClick={handleDecline}
            className="cookie-overlay__btn"
          >
            Decline
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleAccept}
            className="cookie-overlay__btn cookie-overlay__btn--primary"
          >
            Accept Cookies
          </Button>
        </div>
      </div>
    </div>
  );
}
