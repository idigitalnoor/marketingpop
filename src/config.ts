/**
 * Site-wide configuration.
 *
 * WhatsApp business number used by every "contact us" button, the contact form and the game.
 * Digits only, country code first. Override with VITE_WHATSAPP_NUMBER in a `.env` file if it changes.
 */
export const WHATSAPP_NUMBER: string = (import.meta.env.VITE_WHATSAPP_NUMBER || '918448646690').replace(/\D/g, '');

export const BRAND = {
  name: 'MarketingPop',
  tagline: 'MAKE YOUR BRAND THE MAIN CHARACTER.',
};

/** Default message for general "let's talk" buttons. */
export const DEFAULT_CONTACT_MESSAGE = "Hi MarketingPop! 👋 I'd like to talk about marketing for my business.";
