'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import Card from './ui/Card';
import Button from './ui/Button';
import { MailIcon, PhoneIcon, ClockIcon, StarIcon, WhatsAppIcon } from './ui/Icons';
import {
  UK_PHONE_DISPLAY,
  UK_PHONE_E164,
  UK_PHONE_WA_DIGITS,
  PK_SALES_PHONE_DISPLAY,
  PK_SALES_PHONE_E164,
  PK_SALES_WHATSAPP_DIGITS,
} from '@/config/contact';
import { contactApi, testimonialsApi } from '@/api';
import { ApiError } from '@/api/client';
import siteContent from '@/data/site-content.json';

const cc = siteContent.contactSection;

export default function ContactSection() {
  const [rating, setRating] = useState(0);
  const [isReviewForm, setIsReviewForm] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  // Trustpilot widget bootstrap script (load once)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const scriptId = 'tp-widget-bootstrap';
    if (document.getElementById(scriptId)) return;

    const s = document.createElement('script');
    s.id = scriptId;
    s.type = 'text/javascript';
    s.async = true;
    s.src = '//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.js';
    document.body.appendChild(s);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccess(false);
    const form = e.currentTarget;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value.trim();
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim();
    const subject = (form.elements.namedItem('subject') as HTMLInputElement)?.value?.trim() ?? '';
    const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value.trim();
    const phone = (form.elements.namedItem('phone') as HTMLInputElement)?.value?.trim() ?? '';
    if (!name || !email || !message) return;
    setContactLoading(true);
    try {
      await contactApi.submit({ name, email, subject, message, phone });
      setContactSuccess(true);
      form.reset();
    } catch (err) {
      setContactError(err instanceof ApiError ? err.message : cc.forms.errorContact);
    } finally {
      setContactLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);
    const form = e.currentTarget;
    const clientName = (form.elements.namedItem('reviewName') as HTMLInputElement).value.trim();
    const messageContent = (form.elements.namedItem('reviewMessage') as HTMLTextAreaElement).value.trim();
    const reviewTitle = (form.elements.namedItem('reviewTitle') as HTMLInputElement).value.trim();
    if (!clientName || !messageContent || rating === 0) return;
    const reviewText = reviewTitle ? `${reviewTitle}\n\n${messageContent}` : messageContent;
    setReviewLoading(true);
    try {
      await testimonialsApi.create(
        { clientName, reviewText, stars: rating },
        undefined
      );
      setReviewSuccess(true);
      setRating(0);
      form.reset();
    } catch (err) {
      setReviewError(err instanceof ApiError ? err.message : cc.forms.errorReview);
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <section className="pb-section relative w-full overflow-hidden border-b border-pb-border bg-pb-bg" ref={ref}>

      <div className="relative z-10 mx-auto w-full max-w-[var(--page-max)] px-[var(--page-gutter)]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center lg:mb-16"
        >
          <p className="pb-section-label">{cc.badge}</p>
          <h2
            className="mb-6 font-display font-semibold text-pb-text"
            style={{ fontSize: 'var(--text-h1)' }}
          >
            {cc.title}
          </h2>
          <p
            className="mx-auto max-w-3xl leading-relaxed text-pb-muted"
            style={{ fontSize: 'var(--text-lead)' }}
          >
            {cc.subtitle}
          </p>
        </motion.div>

        {/* Toggle Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          <Button
            size="md"
            variant={!isReviewForm ? 'primary' : 'outline'}
            onClick={() => setIsReviewForm(false)}
          >
            {cc.toggleContact}
          </Button>
          <Button
            size="md"
            variant={isReviewForm ? 'primary' : 'outline'}
            onClick={() => setIsReviewForm(true)}
          >
            {cc.toggleReview}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
          {/* Contact Form / Review Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <Card variant="default" className="relative overflow-hidden">
              <h3 className="font-display text-2xl font-semibold text-pb-text mb-6 relative z-10">
                {isReviewForm ? cc.forms.reviewTitle : cc.forms.contactTitle}
              </h3>
              
              {isReviewForm ? (
                <form className="space-y-6 relative z-10" onSubmit={handleReviewSubmit}>
                  <div>
                    <label htmlFor="reviewName" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.nameLabel} *
                    </label>
                    <input
                      type="text"
                      id="reviewName"
                      name="reviewName"
                      required
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.name}
                    />
                  </div>
                  <div>
                    <label htmlFor="reviewEmail" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.emailLabel} *
                    </label>
                    <input
                      type="email"
                      id="reviewEmail"
                      name="reviewEmail"
                      required
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.email}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.reviewRatingLabel} *
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <StarIcon
                            className={`w-8 h-8 ${
                              star <= rating
                                ? 'text-pb-accent fill-pb-accent'
                                : 'text-pb-border fill-pb-border'
                            } transition-colors`}
                            size={32}
                          />
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-pb-muted mt-2">
                      {rating > 0
                        ? (rating > 1 ? cc.forms.ratingHintPlural : cc.forms.ratingHint).replace(
                            '{{N}}',
                            String(rating)
                          )
                        : cc.forms.ratingHintNone}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="reviewTitle" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.reviewTitleLabel} *
                    </label>
                    <input
                      type="text"
                      id="reviewTitle"
                      name="reviewTitle"
                      required
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.reviewTitle}
                    />
                  </div>
                  <div>
                    <label htmlFor="reviewMessage" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.reviewBodyLabel} *
                    </label>
                    <textarea
                      id="reviewMessage"
                      name="reviewMessage"
                      rows={5}
                      required
                      className="w-full resize-none rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.reviewBody}
                    ></textarea>
                  </div>
                  {reviewError && <p className="text-sm text-red-400">{reviewError}</p>}
                  {reviewSuccess && <p className="text-sm text-pb-accent">{cc.forms.successReview}</p>}
                  <Button 
                    type="submit"
                    size="lg" 
                    className="w-full"
                    disabled={rating === 0 || reviewLoading}
                  >
                    {reviewLoading ? cc.forms.submitting : cc.forms.submitReview}
                  </Button>
                </form>
              ) : (
                <form className="space-y-6 relative z-10" onSubmit={handleContactSubmit}>
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.nameLabel}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.name}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.emailLabel}
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.email}
                    />
                  </div>
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.subjectLabel}
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.subject}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="w-full rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={`${UK_PHONE_DISPLAY} or ${PK_SALES_PHONE_DISPLAY}`}
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-pb-muted mb-2">
                      {cc.forms.messageLabel}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      className="w-full resize-none rounded-sm border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent/50 focus:ring-1 focus:ring-pb-accent/40"
                      placeholder={cc.forms.placeholders.message}
                    ></textarea>
                  </div>
                  {contactError && <p className="text-sm text-red-400">{contactError}</p>}
                  {contactSuccess && <p className="text-sm text-pb-accent">{cc.forms.successContact}</p>}
                  <Button type="submit" size="lg" className="w-full" disabled={contactLoading}>
                    {contactLoading ? cc.forms.sending : cc.forms.sendMessage}
                  </Button>
                </form>
              )}
            </Card>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-6"
          >
            <Card variant="default">
              <h3 className="font-display text-2xl font-semibold text-pb-text mb-6">
                {cc.infoCard.title}
              </h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pb-surface border border-pb-border rounded-sm flex items-center justify-center flex-shrink-0">
                    <MailIcon className="text-pb-accent" size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-pb-text mb-1">{cc.infoCard.emailHeading}</h4>
                    <a
                      href={cc.infoCard.emailHref}
                      className="text-pb-accent hover:text-blue-700 transition-colors"
                    >
                      {cc.infoCard.emailDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pb-surface border border-pb-border rounded-sm flex items-center justify-center flex-shrink-0">
                    <PhoneIcon className="text-pb-accent" size={24} />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-lg font-semibold text-pb-text mb-1">{cc.infoCard.phoneHeading}</h4>
                      <p className="text-xs font-semibold text-pb-muted uppercase tracking-wide mb-1">{cc.infoCard.ukBranch}</p>
                      <a
                        href={`tel:${UK_PHONE_E164.replace(/\s/g, '')}`}
                        className="text-pb-accent hover:text-blue-700 transition-colors block"
                      >
                        {UK_PHONE_DISPLAY}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-pb-muted uppercase tracking-wide mb-1">{cc.infoCard.pkBranch}</p>
                      <a
                        href={`tel:${PK_SALES_PHONE_E164.replace(/\s/g, '')}`}
                        className="text-pb-accent hover:text-blue-700 transition-colors block"
                      >
                        {PK_SALES_PHONE_DISPLAY}
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pb-surface border border-pb-border rounded-sm flex items-center justify-center flex-shrink-0">
                    <WhatsAppIcon className="text-pb-accent" size={24} />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-lg font-semibold text-pb-text mb-1">{cc.infoCard.whatsappHeading}</h4>
                      <p className="text-xs font-semibold text-pb-muted uppercase tracking-wide mb-1">{cc.infoCard.ukBranch}</p>
                      <a
                        href={`https://wa.me/${UK_PHONE_WA_DIGITS}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pb-accent hover:text-blue-700 transition-colors block"
                      >
                        {UK_PHONE_DISPLAY}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-pb-muted uppercase tracking-wide mb-1">{cc.infoCard.pkBranch}</p>
                      <a
                        href={`https://wa.me/${PK_SALES_WHATSAPP_DIGITS}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pb-accent hover:text-blue-700 transition-colors block"
                      >
                        {PK_SALES_PHONE_DISPLAY}
                      </a>
                      <p className="text-sm text-pb-muted mt-1">
                        {cc.infoCard.pkWhatsAppNote}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pb-surface border border-pb-border rounded-sm flex items-center justify-center flex-shrink-0">
                    <ClockIcon className="text-pb-accent" size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-pb-text mb-1">{cc.infoCard.hoursHeading}</h4>
                    <p className="text-pb-muted">{cc.infoCard.hoursLine}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Trustpilot Review Widget */}
            <Card variant="default">
              <h3 className="font-display text-2xl font-semibold text-pb-text mb-4">
                {cc.trustpilot.title}
              </h3>
              <p className="text-sm text-pb-muted mb-4">
                {cc.trustpilot.subtitle}
              </p>
              <div className="flex justify-center">
                <div className="w-full max-w-[520px]">
                  <div
                    className="trustpilot-widget"
                    data-locale="en-US"
                    data-template-id="56278e9abfbbba0bdcd568bc"
                    data-businessunit-id="69e0d43879fa28791387d80b"
                    data-style-height="70px"
                    data-style-width="100%"
                  >
                    <a
                      href={cc.trustpilot.linkHref}
                      target="_blank"
                      rel="noopener"
                    >
                      {cc.trustpilot.linkLabel}
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
