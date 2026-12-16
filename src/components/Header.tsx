'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Logo from './Logo';
import Button from './ui/Button';
import { MenuIcon, CloseIcon, ChevronDownIcon } from './ui/Icons';
import siteContent from '@/data/site-content.json';
import { PB_EASE } from '@/lib/motion';

const nav = siteContent.navigation;
const serviceLinks = nav.serviceLinks ?? [];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const servicesMenuId = useId();
  const servicesWrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setServicesOpen(false);
    };
    const onPointer = (e: MouseEvent) => {
      if (!servicesWrapRef.current?.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [servicesOpen]);

  const openServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };

  const scheduleCloseServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setServicesOpen(false), 140);
  };

  const navLinks = nav.headerLinks;
  const servicesActive =
    pathname === '/services' || pathname.startsWith('/services/');

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
        isScrolled || isMenuOpen
          ? 'border-b border-pb-border/80 bg-pb-bg/95 shadow-[0_10px_40px_-18px_rgba(0,0,0,0.55)] backdrop-blur-xl'
          : 'border-b border-transparent bg-pb-bg/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[4.75rem] max-w-[var(--page-max)] items-center justify-between gap-6 px-[var(--page-gutter)] sm:h-[5.5rem] lg:h-[95px]">
        <div className="flex h-full min-w-0 shrink-0 items-center">
          <Logo />
        </div>

        <nav
          className="hidden items-center gap-6 xl:gap-8 lg:flex"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            if (link.href === '/services') {
              return (
                <div
                  key={link.label}
                  ref={servicesWrapRef}
                  className="relative"
                  onMouseEnter={openServices}
                  onMouseLeave={scheduleCloseServices}
                >
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1 text-base font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 ${
                      servicesActive || servicesOpen
                        ? 'text-pb-accent'
                        : 'text-pb-text/90 hover:text-pb-accent'
                    }`}
                    aria-expanded={servicesOpen}
                    aria-controls={servicesMenuId}
                    aria-haspopup="true"
                    onClick={() => {
                      // Hover may already open; keep click as open (close via leave / outside / Esc)
                      openServices();
                    }}
                    onFocus={openServices}
                  >
                    {link.label}
                    <ChevronDownIcon
                      className={`h-4 w-4 transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {servicesOpen ? (
                      <motion.div
                        id={servicesMenuId}
                        role="menu"
                        aria-label="Services"
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: PB_EASE }}
                        className="absolute left-1/2 top-full z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-bg/98 p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                        onMouseEnter={openServices}
                        onMouseLeave={scheduleCloseServices}
                      >
                        {serviceLinks.map((item) => {
                          const active =
                            pathname === item.href ||
                            (item.href !== '/services' &&
                              pathname.startsWith(item.href));
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              role="menuitem"
                              className={`block rounded-xl px-3.5 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 ${
                                active
                                  ? 'bg-pb-accent/15 text-pb-accent'
                                  : 'text-pb-text hover:bg-white/[0.04]'
                              }`}
                              onClick={() => setServicesOpen(false)}
                            >
                              <span className="block text-sm font-semibold">
                                {item.label}
                              </span>
                              {'description' in item && item.description ? (
                                <span className="mt-0.5 block text-xs leading-snug text-pb-muted">
                                  {item.description}
                                </span>
                              ) : null}
                            </Link>
                          );
                        })}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            }

            const isActive =
              pathname === link.href ||
              (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-base font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 ${
                  isActive
                    ? 'text-pb-accent'
                    : 'text-pb-text/90 hover:text-pb-accent'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 lg:block">
          <Link href={nav.cta.href}>
            <Button
              variant="primary"
              size="md"
              showArrow
              className="min-h-[48px] px-7 font-semibold"
            >
              {nav.cta.label}
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="rounded-full p-2 text-pb-text transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pb-accent lg:hidden"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <CloseIcon className="h-6 w-6" />
          ) : (
            <MenuIcon className="h-6 w-6" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: PB_EASE }}
            className="overflow-hidden border-t border-pb-border bg-pb-bg/98 backdrop-blur-xl lg:hidden"
          >
            <nav
              className="flex flex-col gap-1 px-[var(--page-gutter)] py-4"
              aria-label="Mobile"
            >
              {navLinks.map((link, i) => {
                if (link.href === '/services') {
                  return (
                    <motion.div
                      key={link.label}
                      initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: reduceMotion ? 0 : 0.04 + i * 0.04,
                        duration: 0.28,
                        ease: PB_EASE,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setMobileServicesOpen((v) => !v)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 ${
                          servicesActive
                            ? 'text-pb-accent'
                            : 'text-pb-muted hover:bg-white/[0.04] hover:text-pb-text'
                        }`}
                        aria-expanded={mobileServicesOpen}
                      >
                        {link.label}
                        <ChevronDownIcon
                          className={`h-4 w-4 transition-transform ${
                            mobileServicesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence>
                        {mobileServicesOpen ? (
                          <motion.div
                            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: PB_EASE }}
                            className="overflow-hidden pl-2"
                          >
                            {serviceLinks.map((item) => {
                              const active =
                                pathname === item.href ||
                                (item.href !== '/services' &&
                                  pathname.startsWith(item.href));
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setIsMenuOpen(false)}
                                  className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                                    active
                                      ? 'text-pb-accent'
                                      : 'text-pb-muted hover:bg-white/[0.04] hover:text-pb-text'
                                  }`}
                                >
                                  {item.label}
                                </Link>
                              );
                            })}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </motion.div>
                  );
                }

                const isActive =
                  pathname === link.href ||
                  (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <motion.div
                    key={link.label}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.04 + i * 0.04,
                      duration: 0.28,
                      ease: PB_EASE,
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={`block rounded-lg px-3 py-3 text-[15px] font-medium transition-colors ${
                        isActive
                          ? 'text-pb-accent'
                          : 'text-pb-muted hover:bg-white/[0.04] hover:text-pb-text'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
              <div className="mt-3">
                <Link href={nav.cta.href} onClick={() => setIsMenuOpen(false)}>
                  <Button
                    variant="primary"
                    showArrow
                    className="w-full font-semibold"
                  >
                    {nav.cta.label}
                  </Button>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
