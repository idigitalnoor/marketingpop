import type { ServiceId } from './services';

export type ProblemId = 'social' | 'design' | 'gbp' | 'video' | 'nfc' | 'unsure';

export interface Problem {
  id: ProblemId;
  category: string;
  emoji: string;
  title: string;
  detail: string;
  diagnosis: string;
  quote: string;
  solution: string;
  serviceId: ServiceId | null;
  color: 'yellow' | 'sky' | 'pink';
}

export const PROBLEMS: Problem[] = [
  {
    id: 'social', category: 'Social Media', emoji: '📱', color: 'pink',
    title: 'MY INSTAGRAM IS BASICALLY A GHOST TOWN.',
    detail: 'Low reach. Low engagement. No consistency.',
    diagnosis: 'THE INVISIBLE BRAND',
    quote: "Your business exists. Your Instagram exists. But somehow, they haven't met your potential customers yet.",
    solution: 'Social Media Marketing', serviceId: 'social',
  },
  {
    id: 'design', category: 'Graphic Design', emoji: '🎨', color: 'yellow',
    title: 'MY DESIGNS NEED SERIOUS HELP.',
    detail: 'My posts look like they were made in 2005.',
    diagnosis: 'THE DESIGN EMERGENCY',
    quote: 'Your business deserves better than designs that look like they were made during a power cut.',
    solution: 'Graphic Designing', serviceId: 'design',
  },
  {
    id: 'gbp', category: 'Google Visibility', emoji: '📍', color: 'sky',
    title: "GOOGLE DOESN'T KNOW I EXIST.",
    detail: "People nearby can't find my business.",
    diagnosis: 'THE LOCAL MYSTERY',
    quote: 'People nearby are searching. Your business should be showing up.',
    solution: 'Google Business Profile Setup', serviceId: 'gbp',
  },
  {
    id: 'video', category: 'Video Content', emoji: '🎬', color: 'pink',
    title: 'MY VIDEOS GET SKIPPED FASTER THAN ADS.',
    detail: 'No hooks. No storytelling. No attention.',
    diagnosis: 'THE SKIP MAGNET',
    quote: "Your video has approximately 2 seconds to impress. Let's give people a reason to stay.",
    solution: 'Video Editing & Production', serviceId: 'video',
  },
  {
    id: 'nfc', category: 'NFC Products', emoji: '📇', color: 'sky',
    title: 'MY BUSINESS CARDS ARE STUCK IN THE PAST.',
    detail: 'I want smarter ways to connect and share.',
    diagnosis: 'THE OLD-SCHOOL CONNECTOR',
    quote: "Still handing out cards and hoping people remember you? Let's make networking smarter.",
    solution: 'Custom NFC Products', serviceId: 'nfc',
  },
  {
    id: 'unsure', category: 'General Consultation', emoji: '🤷', color: 'yellow',
    title: "HONESTLY, I DON'T KNOW WHAT'S WRONG.",
    detail: 'I just know my marketing could be better.',
    diagnosis: 'THE MARKETING MYSTERY',
    quote: "Something's missing. But we're not going to randomly throw marketing services at you. Let's understand your business first.",
    solution: 'A conversation with MarketingPop', serviceId: null,
  },
];

export const MAX_PICKS = 3;

/**
 * Selection rules:
 * - up to 3 picks, toggling deselects
 * - "unsure" is exclusive both ways
 */
export function toggleProblem(current: ProblemId[], id: ProblemId): ProblemId[] {
  if (current.includes(id)) return current.filter((p) => p !== id);
  if (id === 'unsure') return ['unsure'];
  const withoutUnsure = current.filter((p) => p !== 'unsure');
  if (withoutUnsure.length >= MAX_PICKS) return current;
  return [...withoutUnsure, id];
}

export function isDisabled(current: ProblemId[], id: ProblemId) {
  if (current.includes(id)) return false;
  // Exclusive options stay clickable because selecting them swaps the selection.
  if (id === 'unsure' || current.includes('unsure')) return false;
  return current.length >= MAX_PICKS;
}

export function diagnose(ids: ProblemId[]) {
  const picked = PROBLEMS.filter((p) => ids.includes(p.id));
  const solutions = Array.from(new Set(picked.map((p) => p.solution)));
  return { picked, solutions, combined: picked.length > 1 };
}

export function whatsappMessage(ids: ProblemId[]) {
  const { picked, solutions } = diagnose(ids);
  return [
    "Hi MarketingPop! I just played the Mini Marketing Game. 🎈",
    '',
    'My problems:',
    ...picked.map((p) => `• ${p.title}`),
    '',
    'Diagnosis:',
    ...picked.map((p) => `• ${p.diagnosis}`),
    '',
    'Recommended:',
    ...solutions.map((s) => `• ${s}`),
    '',
    "Let's talk!",
  ].join('\n');
}

/** Map homepage finder bubbles to game problems. */
export const FINDER_OPTIONS: { label: string; problem: ProblemId; color: 'yellow' | 'sky' | 'pink' }[] = [
  { label: 'More Instagram attention?', problem: 'social', color: 'pink' },
  { label: 'Better-looking designs?', problem: 'design', color: 'yellow' },
  { label: 'More local visibility?', problem: 'gbp', color: 'sky' },
  { label: 'Videos people actually watch?', problem: 'video', color: 'pink' },
  { label: 'A smarter way to connect?', problem: 'nfc', color: 'sky' },
];
