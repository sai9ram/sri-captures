import { useState, useEffect } from "react";

const IconArrowUpRight = ({ size = 13 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const IconPhone = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconWhatsApp = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.41a8.19 8.19 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.42 0-2.82-.37-4.05-1.07l-.29-.17-3.12.82.83-3.04-.19-.3a8.16 8.16 0 01-1.25-4.47c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.66c-.25-.12-1.47-.72-1.7-.8-.23-.08-.39-.12-.56.12-.17.25-.64.8-.79.97-.15.17-.29.19-.54.07-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.32-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.78 2.72 4.31 3.81.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29z" />
  </svg>
);

const IconMail = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const IconInstagram = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export interface SiteHeaderProps {
  currentPage: "home" | "story" | "services" | "gallery" | "contact" | "quote";
  onNavigateHome: () => void;
  onNavigateStory: () => void;
  onNavigateServices: () => void;
  onNavigateGallery: () => void;
  onNavigateContact: () => void;
  onNavigateQuote: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenInquire: () => void;
}

export default function SiteHeader({
  currentPage,
  onNavigateHome,
  onNavigateStory,
  onNavigateServices,
  onNavigateGallery,
  onNavigateContact,
  onNavigateQuote,
  onNavigateSection,
  onOpenInquire,
}: SiteHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleWordmarkClick = () => {
    if (currentPage === "story") {
      onNavigateHome();
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  const handleNavClick = (action: () => void) => {
    action();
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={`universal-header universal-header--${currentPage} ${
          isScrolled ? "is-scrolled" : ""
        }`}
        role="banner"
      >
        <div className="universal-header__inner">
          {/* Brand Wordmark (Consistent across all pages) */}
          <button
            className="universal-wordmark"
            onClick={handleWordmarkClick}
            aria-label="SRI CAPTURES - Return to home"
          >
            <img
              src="/images/Sricaptures Logo .jpg"
              alt="Sri Captures Logo"
              className="universal-wordmark__logo"
            />
          </button>

          {/* Desktop & Tablet Navigation */}
          <nav className="universal-nav" aria-label="Main Navigation">
            <button
              className={`universal-nav__item ${
                currentPage === "home" ? "is-active" : ""
              }`}
              onClick={() => handleNavClick(onNavigateHome)}
            >
              Home
            </button>
            <button
              className={`universal-nav__item ${
                currentPage === "story" ? "is-active" : ""
              }`}
              onClick={() => handleNavClick(onNavigateStory)}
            >
              Our Story
            </button>
            <button
              className={`universal-nav__item ${
                currentPage === "services" ? "is-active" : ""
              }`}
              onClick={() => handleNavClick(onNavigateServices)}
            >
              Services
            </button>
            <button
              className={`universal-nav__item ${
                currentPage === "gallery" ? "is-active" : ""
              }`}
              onClick={() => handleNavClick(onNavigateGallery)}
            >
              Gallery
            </button>
            <button
              className={`universal-nav__item ${
                currentPage === "contact" ? "is-active" : ""
              }`}
              onClick={() => handleNavClick(onNavigateContact)}
            >
              Contact
            </button>
          </nav>

          {/* Right Header Actions */}
          <div className="universal-header__actions">
            <button
              className="universal-inquire-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateQuote();
              }}
              aria-label="Build your wedding photography quote"
            >
              <span>Build Your Quote</span>
              <span className="universal-inquire-btn__arrow" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center" }}>
                <IconArrowUpRight size={13} />
              </span>
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              className={`universal-menu-toggle ${
                mobileMenuOpen ? "is-open" : ""
              }`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Universal Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className={`universal-mobile-menu universal-mobile-menu--${currentPage}`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="universal-mobile-menu__backdrop" onClick={() => setMobileMenuOpen(false)} />
          <div className="universal-mobile-menu__panel">
            <div className="universal-mobile-menu__header">
              <div className="universal-mobile-menu__brand-grp">
                <img
                  src="/images/Sricaptures Logo .jpg"
                  alt="Sri Captures Logo"
                  className="universal-mobile-menu__logo"
                />
              </div>
              <button
                className="universal-mobile-menu__close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <nav className="universal-mobile-menu__nav">
              {[
                { label: "Home", action: onNavigateHome, active: currentPage === "home" },
                { label: "Our Story", action: onNavigateStory, active: currentPage === "story" },
                { label: "Services", action: onNavigateServices, active: currentPage === "services" },
                { label: "Gallery", action: onNavigateGallery, active: currentPage === "gallery" },
                { label: "Contact", action: onNavigateContact, active: currentPage === "contact" },
              ].map((item, idx) => (
                <button
                  key={item.label}
                  className={`universal-mobile-menu__link ${
                    item.active ? "is-active" : ""
                  }`}
                  onClick={() => handleNavClick(item.action)}
                >
                  <small>0{idx + 1}</small>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="universal-mobile-menu__footer">
              <button
                className="universal-mobile-menu__cta"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateQuote();
                }}
              >
                <span>Build Your Quote</span>
                <span style={{ display: "inline-flex", alignItems: "center", marginLeft: "6px" }}>
                  <IconArrowUpRight size={13} />
                </span>
              </button>
              <div className="universal-mobile-menu__direct" style={{ display: "flex", flexDirection: "column", gap: "8px", margin: "14px 0 8px", fontSize: "12.5px" }}>
                <a href="tel:+918142490545" style={{ color: "inherit", textDecoration: "none", opacity: 0.9, display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconPhone size={14} />
                  <span>+91 81424 90545</span>
                </a>
                <a href="https://wa.me/918142490545" target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "none", opacity: 0.9, display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconWhatsApp size={14} />
                  <span>WhatsApp: +91 81424 90545</span>
                </a>
                <a href="mailto:sricapture929@gmail.com" style={{ color: "inherit", textDecoration: "none", opacity: 0.9, display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconMail size={14} />
                  <span>sricapture929@gmail.com</span>
                </a>
                <a href="https://instagram.com/sri_capture9?srtk=MW5ndWRmeDF5dW85bw%3D%3D&utm_source=qr" target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "none", opacity: 0.9, display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <IconInstagram size={14} />
                  <span>Instagram: @sri_capture9</span>
                </a>
              </div>
              <p className="universal-mobile-menu__note">
                Wedding stories · India &amp; Worldwide
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
