import { DEFAULT_CONTACT_MESSAGE, WHATSAPP_NUMBER } from '../config';

/** wa.me link to MarketingPop's WhatsApp with an optional prefilled message. */
export function whatsappUrl(message: string = DEFAULT_CONTACT_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message?: string) {
  window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
}

/** Prefilled message for a specific service's buttons. */
export const serviceMessage = (serviceName: string) => `Hi MarketingPop! 👋 I'm interested in ${serviceName}. Can we talk?`;
