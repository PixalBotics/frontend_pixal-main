'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';
import Button from './ui/Button';
import { MenuIcon, CloseIcon } from './ui/Icons';
import siteContent from '@/data/site-content.json';

const nav = siteContent.navigation;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const overHero = isHome && !scrolled;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Home hero: keep chrome transparent until the user actually scrolls
  useEffect(() => {
    if (isHome && window.scrollY <= 12) setScrolled(false);
  }, [isHome, pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const links = nav.headerLinks;
  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <header
      className={`site-header sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
        overHero
          ? 'site-header--over-hero border-b border-transparent bg-transparent'
          : 'border-b border-slate-200/80 bg-white/90 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.35)] backdrop-blur-md'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-[4.5rem] lg:gap-8">
          <div className={`flex-shrink-0 ${overHero ? 'site-header__brand--light' : ''}`}>
            <Logo />
          </div>

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex" aria-label="Primary">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`site-header__link relative rounded-md px-3.5 py-2 text-sm font-medium tracking-tight transition-colors ${
                    overHero
                      ? active
                        ? 'text-white'
                        : 'text-slate-300 hover:text-white'
                      : active
                        ? 'text-slate-900'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full transition-transform duration-300 ${
                      overHero ? 'bg-sky-400' : 'bg-sky-500'
                    } ${active ? 'scale-x-100' : 'scale-x-0'}`}
                    aria-hidden
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden flex-shrink-0 lg:block">
            <Link
              href={nav.cta.href}
              className={
                overHero
                  ? 'inline-flex items-center gap-1.5 rounded-full border border-white/55 px-4 py-2 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10'
                  : undefined
              }
            >
              {overHero ? (
                <>
                  Contact Us <span aria-hidden>↗</span>
                </>
              ) : (
                <Button>{nav.cta.label}</Button>
              )}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`rounded-lg p-2 transition-colors lg:hidden ${
              overHero ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
            }`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-nav"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden lg:hidden"
            >
              <nav
                className={`flex flex-col gap-1 border-t py-4 ${
                  overHero ? 'border-white/10' : 'border-slate-200'
                }`}
                aria-label="Mobile"
              >
                {links.map((link, i) => {
                  const active = isActive(link.href);
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i, duration: 0.3 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`block rounded-lg px-4 py-3 text-base font-medium ${
                          overHero
                            ? active
                              ? 'bg-white/10 text-white'
                              : 'text-slate-200 hover:bg-white/5'
                            : active
                              ? 'bg-sky-50 text-sky-700'
                              : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}
                <div className="pt-2">
                  <Link href={nav.cta.href} className="block w-full" onClick={() => setOpen(false)}>
                    <Button className="w-full">{nav.cta.label}</Button>
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
