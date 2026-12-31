import type { LocaleCode } from '@/lib/i18n';

export type CaptionTone = 'formal' | 'warm' | 'playful' | 'status';

export const CAPTION_TONES: Array<{ id: CaptionTone; label: string; hint: string }> = [
  { id: 'formal', label: 'Formal / Elders', hint: 'Respectful family-led note' },
  { id: 'warm', label: 'Warm Family', hint: 'Heartfelt everyday tone' },
  { id: 'playful', label: 'Playful / Friends', hint: 'Light & joyful invite' },
  { id: 'status', label: 'Short WhatsApp Status', hint: 'Crisp story/status line' },
];

export interface CaptionTemplateInput {
  hostNames: string;
  eventCategory?: string;
  dateLabel?: string;
  venue?: string;
  guestName?: string;
  inviteUrl: string;
  tone: CaptionTone;
  language: LocaleCode;
}

function clean(value?: string): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function joinDetails(dateLabel: string, venue: string): string {
  const parts: string[] = [];
  if (dateLabel) parts.push(dateLabel);
  if (venue) parts.push(venue);
  return parts.join(' | ');
}

/**
 * Deterministic, zero-cost multicultural caption generator.
 * Obeys Zari cultural accuracy guardrails: universally accepted respectful
 * greetings only, zero sectarian/scripture quotes, zero bracket placeholders.
 */
export function buildDeterministicCaption(input: CaptionTemplateInput): string {
  const hosts = clean(input.hostNames) || 'Our Family';
  const category = clean(input.eventCategory) || 'celebration';
  const dateLabel = clean(input.dateLabel);
  const venue = clean(input.venue);
  const guest = clean(input.guestName).slice(0, 60);
  const url = clean(input.inviteUrl);
  const details = joinDetails(dateLabel, venue);

  const detailsLine = (prefix: string) => (details ? `\n${prefix}${details}` : '');

  switch (input.language) {
    case 'hi': {
      const salutation = guest ? `प्रिय ${guest},` : 'सप्रेम नमस्कार,';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nपरिवार के आशीर्वाद और स्नेह के साथ हम आपको ${hosts} के ${category} समारोह में सादर आमंत्रित करते हैं। आपकी उपस्थिति हमारे लिए अत्यंत सम्मान और आनंद की बात होगी।${detailsLine('📅 ')}\n\nनिमंत्रण देखें और RSVP करें:\n${url}`;
        case 'warm':
          return `${salutation}\n${hosts} की ओर से आपको इस शुभ ${category} अवसर का हिस्सा बनने के लिए हार्दिक निमंत्रण। आइए मिलकर खुशियों के इस पल को और भी यादगार बनाएं।${detailsLine('🗓 ')}\n\nपूरा निमंत्रण यहाँ है:\n${url}`;
        case 'playful':
          return `${salutation}\nजश्न की तैयारी शुरू हो चुकी है! ✨ ${hosts} के ${category} में आपका इंतज़ार रहेगा — हँसी, खुशियाँ और ढेर सारी यादें पक्की हैं।${detailsLine('📍 ')}\n\nतुरंत खोलें:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nसादर निमंत्रण 💛 ${url}`;
      }
    }
    case 'ur': {
      const salutation = guest ? `محترم ${guest}،` : 'آداب و سلام،';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nخاندان کی دعاؤں اور خلوص کے ساتھ ہم آپ کو ${hosts} کی ${category} تقریب میں شرکت کی پُرخلوص دعوت دیتے ہیں۔ آپ کی تشریف آوری ہمارے لیے باعثِ مسرت ہوگی۔${detailsLine('📅 ')}\n\nدعوت نامہ دیکھیں اور تصدیق فرمائیں:\n${url}`;
        case 'warm':
          return `${salutation}\n${hosts} کی خوشیوں میں شریک ہونے کے لیے آپ کو دل کی گہرائیوں سے دعوت ہے۔ آئیے اس خوبصورت لمحے کو محبت اور دعاؤں کے ساتھ منائیں۔${detailsLine('🗓 ')}\n\nمکمل دعوت نامہ یہاں دیکھیں:\n${url}`;
        case 'playful':
          return `${salutation}\nخوشیوں کا موقع آ گیا ہے! ✨ ${hosts} کی ${category} میں آپ کا انتظار رہے گا — یادگار شام اور ڈھیر ساری مسکراہٹیں۔${detailsLine('📍 ')}\n\nدعوت نامہ کھولیں:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nپُرخلوص دعوت 💛 ${url}`;
      }
    }
    case 'kn': {
      const salutation = guest ? `ಆತ್ಮೀಯ ${guest},` : 'ನಮಸ್ಕಾರ,';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nಕುಟುಂಬದ ಆಶೀರ್ವಾದ ಮತ್ತು ಪ್ರೀತಿಯೊಂದಿಗೆ ${hosts} ಅವರ ${category} ಸಮಾರಂಭಕ್ಕೆ ನಿಮಗೆ ಗೌರವಪೂರ್ವಕ ಆಹ್ವಾನ. ನಿಮ್ಮ ಉಪಸ್ಥಿತಿ ನಮಗೆ ಅತ್ಯಂತ ಸಂತೋಷ ತರುತ್ತದೆ.${detailsLine('📅 ')}\n\nಆಹ್ವಾನ ಪತ್ರಿಕೆ ಮತ್ತು RSVP:\n${url}`;
        case 'warm':
          return `${salutation}\n${hosts} ಅವರ ಈ ಶುಭ ${category} ಸಂಭ್ರಮದಲ್ಲಿ ನಮ್ಮೊಂದಿಗೆ ಭಾಗಿಯಾಗಲು ಹೃತ್ಪೂರ್ವಕ ಆಹ್ವಾನ. ನಿಮ್ಮ ಶುಭಾಶಯಗಳ ನಿರೀಕ್ಷೆಯಲ್ಲಿ.${detailsLine('🗓 ')}\n\nಇಲ್ಲಿ ತೆರೆಯಿರಿ:\n${url}`;
        case 'playful':
          return `${salutation}\nಸಂಭ್ರಮಕ್ಕೆ ಸಮಯ ಬಂದಿದೆ! ✨ ${hosts} ಅವರ ${category} ಗೆ ನಿಮ್ಮನ್ನು ಆಹ್ವಾನಿಸುತ್ತಿದ್ದೇವೆ — ಖುಷಿ, ಸಂಗೀತ ಮತ್ತು ಸುಂದರ ನೆನಪುಗಳು.${detailsLine('📍 ')}\n\nಕಾರ್ಡ್ ನೋಡಿ:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nಹೃತ್ಪೂರ್ವಕ ಆಹ್ವಾನ 💛 ${url}`;
      }
    }
    case 'ta': {
      const salutation = guest ? `அன்புள்ள ${guest},` : 'வணக்கம்,';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nகுடும்பத்தினரின் ஆசியுடனும் அன்புடனும் ${hosts} அவர்களின் ${category} விழாவிற்கு தங்களை அன்புடன் அழைக்கிறோம். தங்களின் வருகை எங்களுக்குப் பெருமகிழ்ச்சி அளிக்கும்.${detailsLine('📅 ')}\n\nஅழைப்பிதழ் மற்றும் RSVP:\n${url}`;
        case 'warm':
          return `${salutation}\n${hosts} அவர்களின் இந்த இனிய ${category} நிகழ்வில் கலந்துகொண்டு எங்களை மகிழ்விக்க அன்புடன் அழைக்கிறோம்.${detailsLine('🗓 ')}\n\nஅழைப்பிதழைத் திறக்க:\n${url}`;
        case 'playful':
          return `${salutation}\nகொண்டாட்டம் தொடங்கிவிட்டது! ✨ ${hosts} ${category} விழாவிற்கு வாருங்கள் — சந்தோஷம், சிரிப்பு, அழகான நினைவுகள் காத்திருக்கின்றன.${detailsLine('📍 ')}\n\nஇங்கே பாருங்கள்:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nஅன்புடன் அழைக்கிறோம் 💛 ${url}`;
      }
    }
    case 'te': {
      const salutation = guest ? `ప్రియమైన ${guest},` : 'నమస్కారం,';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nకుటుంబ పెద్దల ఆశీస్సులతో మరియు ప్రేమతో ${hosts} వారి ${category} వేడుకకు మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము. మీ రాక మాకు ఎంతో ఆనందాన్ని కలిగిస్తుంది.${detailsLine('📅 ')}\n\nఆహ్వాన పత్రిక & RSVP:\n${url}`;
        case 'warm':
          return `${salutation}\n${hosts} వారి ఈ శుభ ${category} సందర్భంలో మాతో కలిసి ఆనందించాలని హృదయపూర్వకంగా కోరుకుంటున్నాము.${detailsLine('🗓 ')}\n\nపూర్తి ఆహ్వానం ఇక్కడ:\n${url}`;
        case 'playful':
          return `${salutation}\nవేడుకలకు సమయం ఆసన్నమైంది! ✨ ${hosts} ${category} లో కలుద్దాం — ఆనందం, నవ్వులు, మధురమైన జ్ఞాపకాలు.${detailsLine('📍 ')}\n\nఓపెన్ చేయండి:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nసాదర ఆహ్వానం 💛 ${url}`;
      }
    }
    case 'en':
    default: {
      const salutation = guest ? `Dear ${guest},` : 'Warm greetings,';
      switch (input.tone) {
        case 'formal':
          return `${salutation}\nWith the blessings of our families, we cordially invite you to join us for the ${category} of ${hosts}. Your presence and good wishes will make this occasion truly special.${detailsLine('📅 ')}\n\nView your invitation & RSVP:\n${url}`;
        case 'warm':
          return `${salutation}\nWe are delighted to invite you to celebrate the ${category} of ${hosts}. Come share in the warmth, laughter, and memories of this special day.${detailsLine('🗓 ')}\n\nOpen the invitation:\n${url}`;
        case 'playful':
          return `${salutation}\nIt is officially celebration time! ✨ Come join ${hosts} for their ${category} — expect great company, joyful moments, and memories to keep.${detailsLine('📍 ')}\n\nTap to open:\n${url}`;
        case 'status':
          return `✨ ${hosts} — ${category}${dateLabel ? ` · ${dateLabel}` : ''}\nYou are warmly invited 💛 ${url}`;
      }
    }
  }
}

export function buildWhatsAppShareUrl(caption: string): string {
  return `https://wa.me/?text=${encodeURIComponent(caption)}`;
}

export function buildPersonalizedInviteUrl(
  baseUrl: string,
  slug: string,
  guestName?: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanGuest = (guestName ?? '').trim().slice(0, 60);
  const path = `${cleanBase}/i/${encodeURIComponent(slug)}`;
  if (!cleanGuest) return path;
  return `${path}?to=${encodeURIComponent(cleanGuest)}`;
}
