export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalPolicyDoc {
  slug: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export const LEGAL_POLICY_SLUGS = [
  'terms',
  'privacy',
  'refunds',
  'cookies',
  'copyright',
  'data-rights',
  'accessibility',
] as const;

export type LegalPolicySlug = (typeof LEGAL_POLICY_SLUGS)[number];

export const LEGAL_POLICIES: Record<LegalPolicySlug, LegalPolicyDoc> = {
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    subtitle: 'Rules for creating, customizing, and sharing digital invitations on Zari.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. About Zari & Bloomlite Technologies',
        body: [
          'Zari is an interactive digital invitation platform operated by Bloomlite Technologies (registered address placeholder — update before formal commercial filing). By accessing zari.bloomlite.com, you agree to these Terms of Service.',
          'You must be at least 18 years old (or have parental/guardian consent) to create a host account or place a paid order.',
        ],
      },
      {
        heading: '2. Accounts, Google Sign-In & Content Responsibility',
        body: [
          'Hosts may sign in using Google Sign-In via Firebase Authentication. Anonymous draft sessions are provided for convenience and may expire if browser storage is cleared.',
          'You are solely responsible for verifying all names, dates, times, timezones, venues, sacred/religious greetings, uploaded photographs, and personal voice welcome notes before sharing your invitation.',
        ],
      },
      {
        heading: '3. Acceptable Use & Cultural Respect',
        body: [
          'You may not upload unlawful, defamatory, infringing, explicit, or malicious content. Zari reserves the right to block or disable any invitation slug violating these rules.',
        ],
      },
      {
        heading: '4. Plans, Digital Delivery & Validity',
        body: [
          'Build, customize, and preview your invitation free as a draft. Paid editions (Royal, Concierge) are verified via UPI/payment review — or published instantly with a 100% off promo code — unlocking your live shareable link for the configured validity period.',
        ],
      },
      {
        heading: '5. Limitation of Liability',
        body: [
          'Zari provides its platform on an "as is" basis and is not liable for guest attendance outcomes, venue changes, third-party WhatsApp/Maps outages, or indirect damages.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How we handle Google Sign-In profiles, guest RSVPs, uploaded photos, and voice notes.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'Host Accounts: When you sign in with Google, we store your display name, email address, avatar URL, Firebase UID, and saved preferences (preferred language, theme, default host name, WhatsApp contact).',
          'Invitation Content: Event details, sub-events, venue addresses, optional verses, photos compressed to WebP (Firebase Storage), and optional Concierge voice welcome audio clips (max 3MB, stored at invitations/{slug}/voice-note.<ext>).',
          'Guest RSVPs: Guest name, attendance status, guest count, optional dietary notes, song requests, and blessing messages submitted on a host’s published invitation.',
        ],
      },
      {
        heading: '2. How We Use & Protect Data',
        body: [
          'Data is stored in Google Cloud Firestore and Firebase Storage (Mumbai, asia-south1) with row-level Security Rules. Only invitation owners and authorized admins can read RSVPs or private payment receipts.',
          'Optional AI helpers (card extraction, venue stylizer, translation) only run when enabled and never train third-party models using your private payment receipts.',
        ],
      },
      {
        heading: '3. Voice Note & Microphone Privacy',
        body: [
          'Interactive Breath/Blow opening effects (e.g., Blow-to-Reveal) process microphone volume locally in your browser via Web Audio AnalyserNode only after explicit tap permission. Zero audio is recorded, stored, or uploaded for the breath effect.',
          'Personal host voice welcome notes are uploaded explicitly by the host or Concierge studio for guest playback on the invitation.',
        ],
      },
      {
        heading: '4. Contact & Retention',
        body: [
          'For privacy inquiries, email support@zari.bloomlite.com. Drafts and expired invitations may be removed upon owner request under our Data Rights policy.',
        ],
      },
    ],
  },
  refunds: {
    slug: 'refunds',
    title: 'Refund & Cancellation Policy',
    subtitle: 'Clear policy for instant digital editions and done-for-you Concierge styling orders.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. Self-Serve Digital Edition (Royal)',
        body: [
          'Because Royal digital invitations unlock premium templates, personalized links, and your live shareable URL immediately upon payment verification or coupon redemption, orders are generally non-refundable once unlocked and published.',
          'Duplicate payments or failed unlocks caused by a technical error will be refunded in full within 5–7 business days after UTR verification.',
        ],
      },
      {
        heading: '2. Concierge Bundle (₹999)',
        body: [
          'You may request a full refund if you cancel before styling begins (status: Brief Received).',
          'Once studio styling begins (status: In Styling or Review Sent), the Concierge fee is non-refundable, though your order includes up to 2 complimentary revision rounds.',
        ],
      },
      {
        heading: '3. How to Request Help',
        body: [
          'Email support@zari.bloomlite.com with your invitation slug, registered email, and UPI UTR reference number.',
        ],
      },
    ],
  },
  cookies: {
    slug: 'cookies',
    title: 'Cookie & Storage Policy',
    subtitle: 'Essential browser storage, language/currency preferences, and PWA caching.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. Essential Storage',
        body: [
          'Firebase Authentication uses secure browser storage and cookies to keep your host session signed in across visits and PWA launches.',
          'Our Service Worker (zari-v4) caches only core icon/crest assets and an inline offline fallback page. It never caches private APIs, admin screens, or guest RSVPs.',
        ],
      },
      {
        heading: '2. Optional Local Preferences',
        body: [
          'We store lightweight localStorage keys solely on your device: selected language (zari_lang), display currency (zari_currency), hero tagline rotation counter (zari_tagline_idx), splash session flag (zari_splash_seen), and unsaved creator form drafts (zari_create_autosave_v1).',
          'You can review or clear these optional keys anytime using the Cookie Preferences control in the footer.',
        ],
      },
      {
        heading: '3. Third-Party Advertising Trackers',
        body: [
          'Zari does not sell personal data and does not run invasive cross-site advertising cookies inside guest invitations.',
        ],
      },
    ],
  },
  copyright: {
    slug: 'copyright',
    title: 'Copyright & IP Notice',
    subtitle: 'Ownership of Zari designs, code, motion rituals, and user-uploaded media.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. Zari Brand & Original Designs',
        body: [
          'The Zari name, burgundy & antique-gold crest, lotus mandala SVG geometry, opening ritual choreography, editorial layouts, and website code are the intellectual property of Bloomlite Technologies.',
          'You may not copy, resell, scrape, or redistribute Zari templates as standalone products without written permission.',
        ],
      },
      {
        heading: '2. User Content & License',
        body: [
          'You retain full ownership of your names, personal text, photographs, custom monograms, and voice welcome recordings. You grant Zari a limited license to host and display them solely to deliver your invitation.',
        ],
      },
      {
        heading: '3. Takedown Requests',
        body: [
          'If you believe content hosted on Zari infringes your intellectual property, email support@zari.bloomlite.com with the exact URL and proof of ownership.',
        ],
      },
    ],
  },
  'data-rights': {
    slug: 'data-rights',
    title: 'Data Rights & Deletion Requests',
    subtitle: 'Your rights under India’s DPDP Act 2023, GDPR, and CCPA.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. India DPDP Act 2023 Rights',
        body: [
          'As a Data Principal in India, you have the right to access a summary of your personal data, request correction of inaccurate records, withdraw consent, and request erasure of your account, drafts, RSVPs, photos, and voice welcome files.',
        ],
      },
      {
        heading: '2. GDPR & CCPA Rights',
        body: [
          'Users in the EEA, UK, and California may request data export (portability), rectification, deletion, or opt-out of any non-essential processing. Zari does not sell personal information.',
        ],
      },
      {
        heading: '3. How to Delete Your Data',
        body: [
          'Saved draft invitations can be deleted directly inside /account → My Drafts & Designs.',
          'To delete published invitations, RSVPs, uploaded Storage media, or your complete host account, email support@zari.bloomlite.com from your signed-in Google email address. Verified requests are fulfilled within 15 business days.',
        ],
      },
    ],
  },
  accessibility: {
    slug: 'accessibility',
    title: 'Accessibility Statement',
    subtitle: 'Our commitment to inclusive, elder-friendly, multi-script digital invitations.',
    lastUpdated: 'December 31, 2026',
    sections: [
      {
        heading: '1. Key Accessibility Features',
        body: [
          'Every tactile opening ritual (swipe, pull, rotate, hold, or breath) includes an instant single-tap and keyboard fallback (Enter / Space) so elders and assistive-technology users never get blocked.',
          'All animations respect prefers-reduced-motion: reduce, halting continuous spins, sparkles, and dramatic transitions.',
          'High-contrast WCAG AA+ text, >=44px mobile touch targets, and dedicated Google Noto fonts support English, Hindi, Urdu (RTL text with stable LTR chrome), Kannada, Tamil, and Telugu.',
        ],
      },
      {
        heading: '2. Feedback & Support',
        body: [
          'If you encounter an accessibility barrier on any page or invitation, email support@zari.bloomlite.com and our team will prioritize a fix.',
        ],
      },
    ],
  },
};
