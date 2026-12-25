import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SHOP_CATEGORY_SEO } from '@/lib/shop/categorySeo';

interface EdelweissNavProps {
  /** Use light text for dark hero backgrounds (e.g., full-bleed hero images) */
  darkBackground?: boolean;
}

const EdelweissNav: React.FC<EdelweissNavProps> = ({ darkBackground = false }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Accent color for brand dot and active states
  const accentColor = '#EB4C42';

  const collectionLinks = Object.entries(SHOP_CATEGORY_SEO).map(([slug, category]) => ({
    to: `/shop/category/${slug}`,
    label: category.navLabel,
  }));

  const navLinks = [
    { to: '/', label: 'Inicio', exact: true },
    { to: '/estudios-de-pilates', label: 'Estudios' },
    { to: '/instructores-pilates', label: 'Instructores' },
    { to: '/certificacion-pilates', label: 'Certificación' },
    { to: '/hoy', label: 'Lección diaria' },
    { to: '/curso-pilates-online', label: 'Curso online' },
    { to: '/app', label: 'Campus' },
    { to: '/shop', label: 'Tienda', children: collectionLinks },
    { to: '/blog', label: 'Blog' },
    { to: '/about', label: 'Nosotros' },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // The open mobile menu is dark, so the header has to stay clear over it even when scrolled.
  const isSolid = isScrolled && !isMobileMenuOpen;

  // Determine text color based on scroll state and background
  // Default: dark text for light backgrounds
  // darkBackground: light text for dark hero images (before scroll)
  const getTextColor = () => {
    if (isMobileMenuOpen) return 'text-[#F5F4F1]';
    if (isScrolled) return 'text-[#1C1917]';
    if (darkBackground) return 'text-[#F5F4F1]';
    return 'text-[#1C1917]'; // Dark text on light background (default)
  };

  return (
    <>
      {/* Holds the bar's place in the flow; the bar itself rides in the fixed block below. */}
      <div className="h-[29px] sm:h-[33px]" aria-hidden="true" />

      {/* While the menu is open, it and this bar sit above every other fixed element (buy bar, chat button). */}
      <div className={`fixed top-0 left-0 right-0 ${isMobileMenuOpen ? 'z-[70]' : 'z-50'}`}>
        <div
          className={`grid bg-[#2A2624] text-[#EAE8E4] transition-[grid-template-rows] duration-300 ease-out ${
            isScrolled ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
          }`}
        >
          <div className="overflow-hidden">
            <p className="m-0 flex h-[29px] sm:h-[33px] items-center justify-center gap-2 whitespace-nowrap px-4 text-[10px] sm:text-xs font-medium uppercase tracking-widest text-[#EAE8E4]">
              <span className="hidden sm:inline">🇲🇽 Distribución y soporte en México</span>
              <span className="hidden sm:inline opacity-40">•</span>
              <span className="sm:hidden">🇲🇽 Envíos asegurados a los 32 estados</span>
              <span className="hidden sm:inline">Envíos asegurados a los 32 estados de la República Mexicana</span>
            </p>
          </div>
        </div>

        <motion.header
          initial={false}
          animate={{
            backgroundColor: isSolid
              ? 'rgba(245, 244, 241, 0.92)'
              : 'rgba(245, 244, 241, 0)',
            backdropFilter: isSolid ? 'blur(20px)' : 'blur(0px)',
            borderBottomColor: isSolid
              ? 'rgba(28, 25, 23, 0.08)'
              : 'rgba(28, 25, 23, 0)',
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className={`border-b ${getTextColor()}`}
        >
          <div className="max-w-[1800px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="flex items-center justify-between h-16 sm:h-20">

              {/* Logo with accent dot */}
              <Link
                to="/"
                className="relative group z-50 flex items-baseline gap-0.5"
              >
                <motion.span
                  className="text-xl sm:text-2xl font-serif italic tracking-tight"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  Edelweiss
                </motion.span>
                <span
                  className="w-1.5 h-1.5 rounded-full mb-0.5"
                  style={{ backgroundColor: accentColor }}
                />
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center gap-1">
                {navLinks.map((link) => {
                  const active = isActive(link.to, (link as { exact?: boolean }).exact);
                  return (
                    <div key={link.to} className={`relative group ${link.to === '/' ? 'lg:hidden xl:block' : ''}`}>
                      <Link
                        to={link.to}
                        className="relative block whitespace-nowrap px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] xl:px-4 xl:tracking-[0.15em] transition-colors duration-200 hover:opacity-70"
                        style={active ? { color: accentColor } : undefined}
                        aria-haspopup={link.children ? 'menu' : undefined}
                      >
                        {link.label}
                        <AnimatePresence>
                          {active && (
                            <motion.span
                              layoutId="nav-indicator"
                              initial={{ opacity: 0, scaleX: 0 }}
                              animate={{ opacity: 1, scaleX: 1 }}
                              exit={{ opacity: 0, scaleX: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                              className="absolute bottom-0 left-2 right-2 h-[2px] xl:left-4 xl:right-4 rounded-full"
                              style={{ backgroundColor: accentColor }}
                            />
                          )}
                        </AnimatePresence>
                      </Link>

                      {link.children && (
                        <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                          <div className="rounded-2xl border border-[#2A2624]/10 bg-[#F5F4F1]/95 p-2 text-[#1C1917] shadow-xl backdrop-blur-xl" role="menu">
                            <Link
                              to="/shop"
                              className="block rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#2A2624]/5"
                              role="menuitem"
                            >
                              Ver toda la tienda
                            </Link>
                            {link.children.map((child) => (
                              <Link
                                key={child.to}
                                to={child.to}
                                className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-[#2A2624]/5 hover:text-[#EB4C42] transition-colors"
                                role="menuitem"
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden z-50 relative w-10 h-10 flex items-center justify-center"
                aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={isMobileMenuOpen}
              >
                <div className="relative w-6 h-4">
                  <motion.span
                    animate={{
                      rotate: isMobileMenuOpen ? 45 : 0,
                      y: isMobileMenuOpen ? 7 : 0,
                      backgroundColor: isMobileMenuOpen ? '#F5F4F1' : 'currentColor',
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-0 left-0 w-full h-[2px] bg-current origin-center"
                  />
                  <motion.span
                    animate={{
                      opacity: isMobileMenuOpen ? 0 : 1,
                      scaleX: isMobileMenuOpen ? 0 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1/2 left-0 w-full h-[2px] bg-current -translate-y-1/2"
                  />
                  <motion.span
                    animate={{
                      rotate: isMobileMenuOpen ? -45 : 0,
                      y: isMobileMenuOpen ? -7 : 0,
                      backgroundColor: isMobileMenuOpen ? '#F5F4F1' : 'currentColor',
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-current origin-center"
                  />
                </div>
              </button>
            </div>
          </div>
        </motion.header>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[60] bg-[#1C1917]"
          >
            {/* Decorative gradient */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-gradient-to-bl from-[#3E2723]/40 to-transparent rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-gradient-to-tr from-[#5D5550]/30 to-transparent rounded-full blur-3xl" />
            </div>

            {/* Navigation Links */}
            <nav className="relative h-full flex flex-col items-center justify-center px-8">
              <motion.div
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.08,
                      delayChildren: 0.15,
                    },
                  },
                }}
                className="flex flex-col items-center gap-2"
              >
                {navLinks.map((link) => {
                  const active = isActive(link.to, (link as { exact?: boolean }).exact);
                  return (
                    <motion.div
                      key={link.to}
                      variants={{
                        hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
                        visible: {
                          opacity: 1,
                          y: 0,
                          filter: 'blur(0px)',
                          transition: {
                            duration: 0.5,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        },
                      }}
                    >
                      <div className="flex flex-col items-center">
                        <Link
                          to={link.to}
                          className="relative block py-3 text-3xl sm:text-4xl font-serif tracking-tight transition-all duration-300"
                          style={{ color: active ? accentColor : 'rgba(245, 244, 241, 0.6)' }}
                        >
                          <span className="relative hover:text-[#F5F4F1] transition-colors">
                            {link.label}
                            {active && (
                              <motion.span
                                layoutId="mobile-indicator"
                                className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                                style={{ backgroundColor: accentColor }}
                              />
                            )}
                          </span>
                        </Link>
                        {link.children && (
                          <div className="flex max-w-sm flex-wrap justify-center gap-x-4 gap-y-2 pb-3">
                            {link.children.map((child) => (
                              <Link
                                key={child.to}
                                to={child.to}
                                className="text-xs uppercase tracking-[0.12em] text-[#F5F4F1]/50 hover:text-[#F5F4F1] transition-colors"
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Footer info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="absolute bottom-12 left-0 right-0 px-8"
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[#F5F4F1]/40 text-xs uppercase tracking-[0.2em]">
                  <a href="mailto:hello@camadepilates.com" className="hover:text-[#F5F4F1]/70 transition-colors">
                    hello@camadepilates.com
                  </a>
                  <a href="https://wa.me/523222787690" className="hover:text-[#F5F4F1]/70 transition-colors">
                    WhatsApp
                  </a>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EdelweissNav;
