'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Logo from './Logo';
import {
  UK_PHONE_DISPLAY,
  UK_PHONE_E164,
  PK_SALES_PHONE_DISPLAY,
  PK_SALES_PHONE_E164,
} from '@/config/contact';
import {
  LinkedinIcon,
  InstagramIcon,
  FacebookIcon,
  MailIcon,
  PhoneIcon,
  ArrowRightIcon,
  CheckIcon,
} from './ui/Icons';
import siteContent from '@/data/site-content.json';
import Container from './ui/Container';

const ft = siteContent.footer;

const socialIconByName = {
  Email: MailIcon,
  LinkedIn: LinkedinIcon,
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
} as const;

const companyLinks = [
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Team', href: '/team' },
  { label: 'Contact', href: '/contact' },
];

const serviceLinks = [
  { label: 'AI Solutions', href: '/services/ai-solutions' },
  { label: 'Web Development', href: '/services/web-development' },
  { label: 'Mobile Apps', href: '/services/mobile-app-development' },
  { label: 'Digital Marketing', href: '/services/digital-marketing' },
];

const connectChecks = [
  'Get Expert Guidance',
  'Tailored Solutions',
  'Quick Support Service',
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const socialLinks = ft.socialLinks.map((s) => ({
    ...s,
    Icon: socialIconByName[s.name as keyof typeof socialIconByName] ?? MailIcon,
  }));

  return (
    <footer className="relative bg-pb-bg pb-8 pt-10 text-pb-text sm:pb-10 sm:pt-14 lg:pb-12 lg:pt-16">
      <Container>
        {/* One Interchanges-style inset shell */}
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-pb-surface">
          {/* Grid + purple wash */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.55) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage:
                'linear-gradient(90deg, black 0%, black 42%, transparent 78%)',
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-24 bottom-0 h-[70%] w-[55%] opacity-90"
            style={{
              background:
                'radial-gradient(ellipse at 70% 80%, rgba(118,87,246,0.45), transparent 68%)',
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-0 top-0 h-[50%] w-[45%] opacity-70"
            style={{
              background:
                'radial-gradient(ellipse at 80% 20%, rgba(57,120,232,0.28), transparent 65%)',
            }}
            aria-hidden
          />

          {/* Connect */}
          <div className="relative z-10 grid gap-10 px-6 pb-10 pt-10 sm:px-8 sm:pb-12 sm:pt-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12 lg:px-12 lg:pb-14 lg:pt-14 xl:px-16">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                Connect with Us to Explore Solutions
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                Our experts are here to answer your questions and help you find the right path.
              </p>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                {connectChecks.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-white/80">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8A7EDB]">
                      <CheckIcon className="h-3.5 w-3.5 text-white" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex h-[55px] items-center gap-2 rounded-2xl px-7 text-sm font-semibold text-white transition hover:brightness-110"
                  style={{
                    background:
                      'linear-gradient(90deg, #a493ff, #5b57e7, #72bef9)',
                  }}
                >
                  Get A Quote
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex h-[55px] items-center gap-2 rounded-2xl border border-white/15 bg-[#463c65]/90 px-7 text-sm font-semibold text-white transition hover:bg-[#524578]"
                >
                  View All Services
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[380px] items-center justify-center lg:max-w-none lg:justify-end">
              <div className="relative aspect-square w-full max-w-[340px] overflow-hidden rounded-full border border-white/10 shadow-[0_30px_80px_-28px_rgba(0,0,0,0.75)] lg:max-w-[380px]">
                <Image
                  src="/images/hero/hero-engineering-desk.jpg"
                  alt="Pixalbotics team at work"
                  fill
                  className="object-cover"
                  sizes="380px"
                />
              </div>
              <div className="absolute left-2 top-[18%] rounded-2xl border border-white/10 bg-white px-4 py-2.5 text-sm font-semibold text-pb-bg shadow-lg sm:left-0">
                Questions?
                <span
                  className="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45 bg-white"
                  aria-hidden
                />
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-6 border-t border-white/10 sm:mx-8 lg:mx-12 xl:mx-16" />

          {/* Columns */}
          <div className="relative z-10 grid grid-cols-1 gap-10 px-6 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-12 xl:px-16">
            <div className="lg:col-span-3">
              <Logo />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
                {ft.tagline}
              </p>
              <div className="mt-6 flex gap-2.5">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:-translate-y-0.5 hover:border-pb-accent/50 hover:bg-pb-accent/15 hover:text-white"
                    aria-label={social.name}
                  >
                    <social.Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white">Company</h3>
              <ul className="mt-4 space-y-2.5">
                {companyLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/55 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white">Service</h3>
              <ul className="mt-4 space-y-2.5">
                {serviceLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/55 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-white">Newsletter</h3>
              <form
                className="mt-4 flex max-w-md gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  window.location.href = `/contact?email=${encodeURIComponent(email)}`;
                }}
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 rounded-full border border-white/45 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-white/70"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#f0f0f0] px-5 py-3 text-sm font-semibold text-[#1a1a1f] transition hover:bg-white"
                >
                  Join
                </button>
              </form>

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">Call us</h3>
                  <ul className="mt-3 space-y-2 text-sm text-white/55">
                    <li>
                      <a
                        href={`tel:${UK_PHONE_E164.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-2 hover:text-white"
                      >
                        <PhoneIcon className="h-3.5 w-3.5 text-[#8A7EDB]" />
                        {UK_PHONE_DISPLAY}
                      </a>
                    </li>
                    <li>
                      <a
                        href={`tel:${PK_SALES_PHONE_E164.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-2 hover:text-white"
                      >
                        <PhoneIcon className="h-3.5 w-3.5 text-[#8A7EDB]" />
                        {PK_SALES_PHONE_DISPLAY}
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Email us</h3>
                  <a
                    href={ft.contactEmailHref}
                    className="mt-3 inline-flex items-center gap-2 text-sm text-white/55 hover:text-white"
                  >
                    <MailIcon className="h-3.5 w-3.5 text-[#8A7EDB]" />
                    {ft.contactEmailDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="relative z-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 px-6 py-5 sm:flex-row sm:px-8 lg:px-12 xl:px-16">
            <p className="text-sm text-white/45">
              Copyright © {new Date().getFullYear()} | {ft.copyrightBrand}. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm text-white/45">
              {ft.bottomLinks.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              ))}
              <a href="#main" className="hover:text-white">
                Back to top
              </a>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
