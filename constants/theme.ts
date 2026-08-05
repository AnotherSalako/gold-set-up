// Minimalist monochrome theme for a high-value gold trading operations app.
// Warm off-white surfaces, near-black ink, soft shadows instead of hard
// borders — and exactly one accent (a muted bronze-gold) reserved for the
// things that matter: the brand, and money. Everything else stays in
// black / white / grey so the accent never has to compete for attention.

export const colors = {
  bg: '#F5F4F1',
  surface: '#FFFFFF',
  surfaceSunken: '#EEECE7',
  surfaceRaised: '#FFFFFF',

  ink: '#15130F',
  border: 'rgba(21,19,15,0.08)',
  borderSubtle: 'rgba(21,19,15,0.06)',

  gold: '#B07F2E',
  goldMuted: '#8C662B',
  goldSoft: 'rgba(176,127,46,0.12)',

  textPrimary: '#15130F',
  textSecondary: '#66625A',
  textMuted: '#A29D91',
  textOnInk: '#F5F4F1',
  textOnInkMuted: 'rgba(245,244,241,0.62)',

  success: '#3F7D52',
  successSoft: 'rgba(63,125,82,0.12)',
  warning: '#B0762E',
  warningSoft: 'rgba(176,118,46,0.12)',
  danger: '#A23B32',
  dangerSoft: 'rgba(162,59,50,0.12)',
  info: '#4A6FA0',
  infoSoft: 'rgba(74,111,160,0.12)',

  chartTrack: '#E6E3DC',
  chartTrackOnInk: 'rgba(245,244,241,0.14)',

  // Brighter status variants for use on the dark ink panel — the base
  // status colors are tuned for contrast against white and read too dim
  // on near-black.
  successOnInk: '#5FBE7D',
  warningOnInk: '#D9A25A',
  dangerOnInk: '#E06B5E',
} as const;

// Categorical identity for the inventory-type donut chart — validated for
// CVD-safe adjacent contrast on a white card surface (worst adjacent pair
// ΔE 9.1 protan / 22.9 normal-vision). Two slots sit below 3:1 contrast on
// white by design; that WARN is mitigated by the legend's direct labels
// (never color alone) rather than dismissed.
export const categorical = {
  bar: '#2a78d6',
  dust: '#eb6834',
  jewelry: '#1baf7a',
  consignment: '#eda100',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

// Soft shadow is the primary separation technique here, not borders.
// Kept subtle and warm (never a cold blue-grey shadow).
export const shadow = {
  card: {
    shadowColor: '#15130F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  raised: {
    shadowColor: '#15130F',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 32,
    elevation: 8,
  },
} as const;

export const typography = {
  display: { fontSize: 25, fontWeight: '700' as const, letterSpacing: -0.4 },
  title: { fontSize: 17, fontWeight: '700' as const, letterSpacing: -0.2 },
  subtitle: { fontSize: 13.5, fontWeight: '600' as const },
  body: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 11, fontWeight: '500' as const },
  mono: { fontVariant: ['tabular-nums'] as const },
};

export const roleLabels: Record<string, string> = {
  owner: 'Owner',
  manager: 'Manager',
  staff: 'Staff',
  auditor: 'Auditor',
};

export const statusColor = (status: string) => {
  switch (status) {
    case 'approved':
    case 'completed':
    case 'in_stock':
    case 'active':
      return colors.success;
    case 'pending':
      return colors.warning;
    case 'rejected':
    case 'locked':
    case 'disabled':
      return colors.danger;
    case 'sold':
    case 'transferred':
      return colors.info;
    default:
      return colors.textMuted;
  }
};
