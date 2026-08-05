import type { Role } from '@/lib/db/types';

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** Route to navigate to when this step becomes active. */
  navigateTo: string;
  /** Switches the active demo user to this role before navigating, if not already that role. */
  asRole?: Role;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'dashboard',
    title: 'The command center',
    body: "Stock on hand, cash position, a live security score, and what just happened — all in one glance. This is what the owner opens first every morning.",
    navigateTo: '/(app)/(tabs)',
    asRole: 'owner',
  },
  {
    id: 'inventory',
    title: 'Every item, fully traceable',
    body: 'Tap the locked 50g bar (GB-1005) — you\'ll see exactly why it\'s locked and who touched it last. Nothing can be sold or transferred while it stays locked.',
    navigateTo: '/(app)/(tabs)/inventory',
  },
  {
    id: 'transactions',
    title: 'Buy, sell, transfer',
    body: 'Tap "New transaction" and try a sale above ₦2,000,000. Watch it request approval instead of completing instantly — that\'s the point.',
    navigateTo: '/(app)/(tabs)/transactions',
  },
  {
    id: 'approvals',
    title: 'A second person has to sign off',
    body: "You're now signed in as the Manager. High-value requests land here. Owners can't approve their own requests either — no single person can move real money alone.",
    navigateTo: '/(app)/approvals',
    asRole: 'manager',
  },
  {
    id: 'audit-trail',
    title: 'Nothing here can be edited or deleted',
    body: 'Every action from the last few minutes — yours included — is sitting here with a timestamp and a device name. This is what makes disputes resolvable.',
    navigateTo: '/(app)/audit-trail',
    asRole: 'owner',
  },
  {
    id: 'reconciliation',
    title: 'Stock, cash, and reality — side by side',
    body: 'What the system expects, compared against what\'s physically counted. Variance shows up immediately, not at month-end.',
    navigateTo: '/(app)/reconciliation',
  },
  {
    id: 'alerts',
    title: 'It watches for the things you\'d miss',
    body: 'A login from an unrecognized device, stock running low, an approval sitting too long — surfaced automatically, not buried in a report.',
    navigateTo: '/(app)/alerts',
  },
  {
    id: 'admin',
    title: 'The owner keeps final control',
    body: 'Lock any record instantly, disable a staff account the moment it\'s a concern — no waiting, no developer needed.',
    navigateTo: '/(app)/admin',
  },
];
