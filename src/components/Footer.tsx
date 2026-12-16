'use client';

import React from 'react';
import Link from 'next/link';
import Logo from './Logo';
import {
  UK_PHONE_DISPLAY,
  UK_PHONE_E164,
  UK_PHONE_WA_DIGITS,
  PK_SALES_PHONE_DISPLAY,
  PK_SALES_PHONE_E164,
  PK_SALES_WHATSAPP_DIGITS,
} from '@/config/contact';
import {
  LinkedinIcon,
  InstagramIcon,
  FacebookIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
} from './ui/Icons';
import siteContent from '@/data/site-content.json';
import Container from './ui/Container';
import Reveal from './ui/Reveal';

const ft = siteContent.footer;

const socialIconByName = {
  Email: MailIcon,
  LinkedIn: LinkedinIcon,
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
} as const;

export default function Footer() {
  const socialLinks = ft.socialLinks.map((s) => ({
    ...s,
    Icon: socialIconByName[s.name as keyof typeof socialIconByName] ?? MailIcon,
  }));

  return (
    <footer className="border-t border-pb-border bg-pb-bg text-pb-text">
      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-4" delay={0}>
            <div className="flex items-center">
              <Logo />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-pb-muted">{ft.tagline}</p>
            <div className="mt-6 flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-pb-border text-pb-muted transition-colors hover:border-pb-accent/40 hover:text-pb-text"
                  aria-label={social.name}
                >
                  <social.Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={80}>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-pb-muted">
              {ft.quickLinksTitle}
            </h3>
            <ul className="mt-4 space-y-3">
              {ft.quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-pb-muted transition-colors hover:text-pb-text"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-2" delay={140}>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-pb-muted">
              {ft.companyTitle}
            </h3>
            <ul className="mt-4 space-y-3">
              {ft.companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-pb-muted transition-colors hover:text-pb-text"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-4" delay={200}>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-pb-muted">
              {ft.contactTitle}
            </h3>
            <ul className="mt-4 space-y-4 text-sm text-pb-muted">
              <li className="flex items-start gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 text-pb-accent" />
                <a href={ft.contactEmailHref} className="hover:text-pb-text">
                  {ft.contactEmailDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-pb-accent" />
                <div className="space-y-1">
                  <a href={`tel:${UK_PHONE_E164.replace(/\s/g, '')}`} className="block hover:text-pb-text">
                    UK: {UK_PHONE_DISPLAY}
                  </a>
                  <a
                    href={`tel:${PK_SALES_PHONE_E164.replace(/\s/g, '')}`}
                    className="block hover:text-pb-text"
                  >
                    Pakistan: {PK_SALES_PHONE_DISPLAY}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-pb-accent" />
                <div className="space-y-1">
                  <a
                    href={`https://wa.me/${UK_PHONE_WA_DIGITS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:text-pb-text"
                  >
                    UK WhatsApp: {UK_PHONE_DISPLAY}
                  </a>
                  <a
                    href={`https://wa.me/${PK_SALES_WHATSAPP_DIGITS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:text-pb-text"
                  >
                    Pakistan WhatsApp: {PK_SALES_PHONE_DISPLAY}
                  </a>
                  <span className="block text-xs text-pb-muted/80">{ft.whatsappPkNote}</span>
                </div>
              </li>
              <li className="text-pb-muted">{ft.hoursLine}</li>
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-pb-border pt-6 sm:flex-row" delay={120} variant="fade">
          <p className="text-sm text-pb-muted">
            © {new Date().getFullYear()} {ft.copyrightBrand}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-pb-muted">
            {ft.bottomLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-pb-text">
                {link.label}
              </Link>
            ))}
          </div>
        </Reveal>
      </Container>
    </footer>
  );
}
