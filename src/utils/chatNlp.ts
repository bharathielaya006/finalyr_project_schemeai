import { Lang } from '@/data/i18n';
import { Scheme, schemes } from '@/data/schemes';
import { getLocalizedScheme } from '@/data/schemeTranslations';

export type ChatLang = 'en' | 'ta' | 'hi';

export function toChatLang(lang: Lang): ChatLang {
  if (lang === 'ta') return 'ta';
  if (lang === 'hi') return 'hi';
  return 'en';
}

// Regional Tamil dialect, slang, and Tanglish keyword tokens
const TAMIL_SLANG_AND_TANGLISH_TOKENS = [
  'vanakkam', 'epdi', 'eppadi', 'iruka', 'irukka', 'iruku', 'irukku', 'venum', 'vendum',
  'kedakkuma', 'kidaikkuma', 'kedaikum', 'kidaikum', 'evlo', 'evvalavu', 'sollu', 'sollunga',
  'enna', 'ennada', 'ennanga', 'puriyala', 'machan', 'machi', 'machaa', 'thala', 'bro',
  'vivasayi', 'vivasayam', 'uzhavargal', 'vayal', 'payir', 'kaadu', 'maadu',
  'padippu', 'kalvi', 'kadan', 'thozhil', 'vyabaram', 'kaasu', 'panam', 'veedu',
  'ponnu', 'pengal', 'magalir', 'thatha', 'paati', 'vayasu', 'mudhiyor',
  'maruthuvam', 'vaithiyam', 'udambu', 'noi', 'aavathu', 'panalam', 'pannalam',
  'kudukrangala', 'tharuvaanga', 'tharuvaangala', 'ungaluku', 'enakku', 'enaku',
  'kettu', 'solluda', 'aama', 'illa', 'ille', 'irundha', 'vandha', 'poga',
  'kudisai', 'kudiyiruppu', 'manai', 'aaspthiri', 'aaspathiri', 'vaangalam', 'vaanga',
];

const HINGLISH_TOKENS = [
  'namaste', 'namaskar', 'kaise', 'kya', 'milega', 'milegi', 'chahiye', 'batao', 'bataiye',
  'kisan', 'kheti', 'yojana', 'yojna', 'chhatravritti', 'padhai', 'karz', 'vyapar',
  'paisa', 'paise', 'mahila', 'beti', 'ghar', 'makan', 'swasthya', 'ilaj', 'dawai',
  'bima', 'buzurg', 'vriddha', 'nahi', 'haan', 'mera', 'meri', 'humara', 'aap',
  'apply kaise', 'kab milega', 'kitna', 'kaun', 'si', 'kaha', 'kahan',
];

/**
 * Detect whether user input is Tamil ('ta'), Hindi ('hi'), or English ('en').
 * Handles Unicode scripts as well as Tanglish (Tamil slang/dialect in Latin) and Hinglish.
 */
export function detectInputLanguage(text: string, fallbackLang: Lang): ChatLang {
  const cleaned = text.trim();
  if (!cleaned) return toChatLang(fallbackLang);

  // 1. Check Unicode scripts first (strongest signal)
  const tamilChars = (cleaned.match(/[\u0B80-\u0BFF]/g) || []).length;
  const devanagariChars = (cleaned.match(/[\u0900-\u097F]/g) || []).length;
  const latinChars = (cleaned.match(/[A-Za-z]/g) || []).length;

  if (tamilChars > 0 && tamilChars >= devanagariChars) {
    return 'ta';
  }
  if (devanagariChars > 0 && devanagariChars > tamilChars) {
    return 'hi';
  }

  // 2. Check Tanglish / regional Tamil slang or Hinglish when typed in English script
  if (latinChars > 0) {
    const lower = cleaned.toLowerCase();
    const words = lower.split(/[^a-z]+/).filter(Boolean);

    let taScore = 0;
    let hiScore = 0;

    for (const w of words) {
      if (TAMIL_SLANG_AND_TANGLISH_TOKENS.includes(w)) taScore++;
      if (HINGLISH_TOKENS.includes(w)) hiScore++;
    }

    if (taScore > hiScore && taScore >= 1) return 'ta';
    if (hiScore > taScore && hiScore >= 1) return 'hi';

    // If user didn't use clear Tamil/Hindi words, respect selected UI language only if it's English,
    // otherwise respond in English since the input itself is English.
    return 'en';
  }

  return toChatLang(fallbackLang);
}

/**
 * Normalize regional Tamil dialects, slang, Tanglish, Hindi variants, and English queries
 * into canonical intent categories matching our schemes dataset.
 */
const INTENT_KEYWORDS: Record<string, string[]> = {
  greeting: [
    'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'hii',
    'வணக்கம்', 'வணக்கம்பா', 'வணக்கங்க', 'ஹலோ', 'ஹாய்', 'நல்லா இருக்கியா', 'எப்படி இருக்கீங்க',
    'எப்படி இருக்க', 'சொல்லுங்க', 'சொல்லுப்பா', 'ஏப்பா', 'வணக்கம் அண்ணா',
    'vanakkam', 'epdi iruka', 'epdi irukinga', 'nalla irukiya', 'sollunga', 'machan', 'machi',
    'नमस्ते', 'नमस्कार', 'हेलो', 'हाय', 'कैसे हो', 'कैसी हो', 'आप कैसे हैं', 'प्रणाम', 'namaste', 'namaskar',
  ],
  farmer: [
    'farmer', 'farming', 'agriculture', 'crop', 'irrigation', 'solar pump', 'kisan', 'pm kisan', 'pm-kisan', 'pmfby', 'kcc', 'kusum', 'tractor', 'seed', 'fertilizer', 'land', 'farm',
    'விவசாய', 'விவசாயி', 'விவசாயம்', 'உழவர்', 'வயல்', 'காடு', 'கழனி', 'பயிர்', 'பாசனம்', 'கிசான்',
    'பிஎம் கிசான்', 'சோலார்', 'பம்ப்', 'உரம்', 'விதை', 'நிலம்', 'நெல்', 'பயிர்க் காப்பீடு', 'கிரெடிட் கார்டு',
    'vivasayi', 'vivasayam', 'uzhavargal', 'vayal', 'payir', 'kaadu', 'maadu', 'panna', 'paasanam',
    'किसान', 'खेती', 'कृषि', 'फसल', 'सिंचाई', 'पीएम किसान', 'बीज', 'खाद', 'जमीन', 'सोलर पंप', 'kheti', 'krishi', 'fasal',
  ],
  scholarship: [
    'scholarship', 'student', 'study', 'college', 'school', 'tuition', 'fees', 'degree', 'diploma', 'phd', 'masters', 'meal', 'poshan', 'apprentice', 'stipend', 'nsp', 'sc', 'st', 'obc', 'minority',
    'படிப்பு', 'உதவித்தொகை', 'ஸ்காலர்ஷிப்', 'மாணவர்', 'மாணவி', 'காலேஜ்', 'கல்லூரி', 'ஸ்கூல்', 'பள்ளி',
    'பீஸ்', 'கட்டணம்', 'புக்', 'புத்தகம்', 'கல்வி', 'பயிற்சி', 'மதிய உணவு', 'ஸ்டைபண்ட்', 'கல்வி உதவி',
    'padippu', 'padikka', 'kalvi', 'maanavar', 'college', 'school', 'fees', 'book', 'scholarship', 'stipend', 'degree',
    'छात्रवृत्ति', 'छात्र', 'पढ़ाई', 'शिक्षा', 'स्कूल', 'कॉलेज', 'फीस', 'किताब', 'मध्याह्न भोजन', 'वजीफा', 'chhatravritti', 'padhai', 'shiksha',
  ],
  'women welfare': [
    'women', 'woman', 'girl', 'daughter', 'mother', 'maternity', 'pregnant', 'sukanya', 'beti', 'mahila', 'widow', 'female', 'baby', 'child', 'matru',
    'பெண்', 'பெண்கள்', 'பொண்ணு', 'மகளிர்', 'மகள்', 'குழந்தை', 'அம்மா', 'அக்கா', 'தங்கச்சி', 'கர்ப்பிணி',
    'மகப்பேறு', 'சுகன்யா', 'மகிளா', 'பேட்டி', 'திருமணம்', 'விதவை', 'தாய்',
    'ponnu', 'pengal', 'magalir', 'magal', 'kuzhandhai', 'amma', 'akka', 'thangachi', 'garbhini', 'prsav', 'kalyanam',
    'महिला', 'महिलाएं', 'बेटी', 'लड़की', 'माता', 'गर्भवती', 'मातृत्व', 'सुकन्या', 'विधवा', 'बच्ची', 'mahila', 'beti', 'ladki', 'garbhvati',
  ],
  startup: [
    'startup', 'business', 'loan', 'mudra', 'enterprise', 'shop', 'vendor', 'artisan', 'carpenter', 'tailor', 'blacksmith', 'potter', 'self employed', 'capital', 'credit', 'subsidy', 'vishwakarma', 'svanidhi', 'pmegp', 'stand up', 'stand-up', 'money', 'fund',
    'தொழில்', 'வியாபாரம்', 'கடன்', 'லோன்', 'காசு', 'பணம்', 'மூலதனம்', 'கடை', 'பிசினஸ்', 'ஸ்டார்ட்அப்',
    'முத்ரா', 'விஸ்வகர்மா', 'தையல்', 'தச்சர்', 'கொல்லர்', 'குயவர்', 'கைவினை', 'சாலையோர', 'விற்பனை', 'மானியம்', 'முதலீடு',
    'thozhil', 'vyabaram', 'kadan', 'loan', 'kaasu', 'panam', 'kadai', 'business', 'startup', 'mudra', 'panam venum', 'kadan kidaikkuma',
    'स्टार्टअप', 'व्यापार', 'व्यवसाय', 'ऋण', 'लोन', 'कर्ज', 'दुकान', 'मुद्रा', 'विश्वकर्मा', 'कारीगर', 'सब्सिडी', 'पैसा', 'पूंजी', 'vyapar', 'karz', 'rin', 'dukan',
  ],
  'education loan': [
    'education loan', 'study loan', 'college loan', 'abroad', 'overseas', 'vidya lakshmi', 'csis', 'interest subsidy', 'foreign study',
    'கல்விக் கடன்', 'படிப்பு கடன்', 'கல்வி லோன்', 'வெளிநாடு', 'வித்யா லட்சுமி', 'வட்டி மானியம்', 'காலேஜ் லோன்',
    'kalvi kadan', 'padippu loan', 'college loan', 'velinaadu', 'vidya lakshmi',
    'शिक्षा ऋण', 'एजुकेशन लोन', 'पढ़ाई लोन', 'विदेश अध्ययन', 'विद्या लक्ष्मी', 'ब्याज सब्सिडी', 'shiksha rin', 'education loan',
  ],
  'senior citizen': [
    'senior', 'senior citizen', 'elderly', 'old age', 'pension', 'retired', '60+', '70+', 'grandpa', 'grandma', 'wheelchair', 'hearing aid', 'ignoaps', 'pmvvy', 'avyay', 'pmjjby', 'pmsby', 'life insurance', 'accident insurance',
    'முதியோர்', 'மூத்த குடிமக்கள்', 'வயதான', 'வயசானவங்க', 'பெரியவங்க', 'தாத்தா', 'பாட்டி', 'பென்ஷன்', 'ஓய்வூதியம்',
    'சக்கர நாற்காலி', 'காது கருவி', 'கண்ணாடி', 'ஆயுள் காப்பீடு', 'விபத்து காப்பீடு', 'வய வந்தனா',
    'thatha', 'paati', 'vayasu', 'vayasana', 'mudhiyor', 'periyavanga', 'pension', 'oivoodhiyam',
    'वरिष्ठ', 'बुजुर्ग', 'वृद्ध', 'वृद्धावस्था', 'पेंशन', 'दादा', 'दादी', 'नाना', 'नानी', 'रिटायर्ड', 'व्हीलचेयर', 'buzurg', 'vriddha', 'pension',
  ],
  health: [
    'health', 'medical', 'hospital', 'doctor', 'treatment', 'insurance', 'cashless', 'surgery', 'ayushman', 'pmjay', 'medicine', 'illness', 'disease', 'free treatment',
    'மருத்துவம்', 'மருத்துவமனை', 'ஆஸ்பத்திரி', 'வைத்தியம்', 'டாக்டர்', 'சிகிச்சை', 'ஆபரேஷன்', 'உடம்பு',
    'நோய்', 'மருந்து', 'காப்பீடு', 'ஆயுஷ்மான்', 'இலவச சிகிச்சை', 'சுகாதாரம்',
    'maruthuvam', 'aaspathiri', 'aaspthiri', 'hospital', 'vaithiyam', 'udambu', 'noi', 'sigichai', 'marundhu', 'ayushman',
    'स्वास्थ्य', 'अस्पताल', 'इलाज', 'डॉक्टर', 'बीमा', 'दवाई', 'ऑपरेशन', 'आयुष्मान', 'बीमारी', 'swasthya', 'aspatal', 'ilaj', 'dawai', 'bima',
  ],
  housing: [
    'house', 'home', 'housing', 'pmay', 'awas', 'home loan', 'construct', 'build house', 'roof', 'kutcha', 'pucca', 'toilet', 'shelter',
    'வீடு', 'வீடு கட்ட', 'குடிசை', 'மனை', 'வீட்டு கடன்', 'ஆவாஸ்', 'கான்கிரீட் வீடு', 'வாடகை', 'கழிப்பறை', 'வீட்டு வசதி',
    'veedu', 'veedu katta', 'kudisai', 'manai', 'veetu kadan', 'awas',
    'आवास', 'घर', 'मकान', 'होम लोन', 'कच्चा मकान', 'पक्का घर', 'शौचालय', 'ghar', 'makan', 'awas',
  ],
};

const GENERIC_QUERY_WORDS = new Set([
  'scheme', 'schemes', 'yojana', 'yojna', 'plan', 'plans', 'government', 'govt', 'india',
  'indian', 'help', 'tell', 'show', 'list', 'give', 'want', 'need', 'please', 'what',
  'which', 'about', 'with', 'from', 'have', 'that', 'this', 'there', 'available', 'under',
  'machan', 'machi', 'machaa', 'enna', 'iruku', 'irukku', 'venum', 'sollu', 'sollunga',
  'kidaikkuma', 'kedakkuma', 'evlo', 'epdi', 'eppadi', 'batao', 'bataiye', 'kaise', 'milega',
  'chahiye', 'kaun', 'kitna', 'திட்டம்', 'திட்டங்கள்', 'என்ன', 'வேணும்', 'வேண்டும்', 'கிடைக்கும்',
  'योजना', 'योजनाएं', 'कौन', 'क्या', 'चाहिए', 'बताओ', 'बताइए', 'मिलेगा',
]);

function matchesKeyword(lowerQuery: string, queryWords: string[], keyword: string): boolean {
  const kw = keyword.toLowerCase();
  // Pure ASCII / Latin keyword: match whole word or phrase boundaries to avoid 'akka' in 'vanakkam'
  if (/^[a-z0-9\s\-+]+$/.test(kw)) {
    if (kw.includes(' ')) {
      return lowerQuery.includes(kw);
    }
    return queryWords.includes(kw);
  }
  // Tamil / Devanagari script keyword: substring match handles agglutinative suffixes naturally
  return lowerQuery.includes(kw);
}

// Detect intent matches across Tamil dialects, slang, Tanglish, Hindi, Hinglish, and English
function detectIntentMatches(query: string): string[] {
  const lower = query.toLowerCase();
  const queryWords = lower.split(/[^a-z0-9]+/).filter(Boolean);
  const matchedIntents: string[] = [];

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (keywords.some((kw) => matchesKeyword(lower, queryWords, kw))) {
      matchedIntents.push(intent);
    }
  }
  return matchedIntents;
}

/**
 * Determine if a speech-to-text transcript is unclear/noisy and should prompt the user to repeat.
 */
export function isUnclearTranscript(text: string, confidence?: number): boolean {
  const trimmed = (text || '').trim();
  if (!trimmed) return true;

  // Very low recognition confidence from browser engine
  if (typeof confidence === 'number' && confidence > 0 && confidence < 0.42) {
    return true;
  }

  // Strip punctuation and whitespace
  const stripped = trimmed.replace(/[\s.,!?;:'"()[\]{}\-–—।]/g, '');
  if (stripped.length < 2) return true;

  // Common filler / noise-only utterances
  const lower = trimmed.toLowerCase().replace(/[.,!?;।]/g, '').trim();
  const fillers = new Set([
    'uh', 'um', 'umm', 'hmm', 'hm', 'er', 'ah', 'oh', 'ha', 'aa', 'mmm', 'huh',
    'ஆ', 'ம்', 'ம்ம்', 'உம்', 'அ', 'ஓ', 'ஹா', 'ஏ',
    'अ', 'आ', 'उम', 'हम्म', 'ओह', 'ए', 'अरे',
  ]);
  if (fillers.has(lower)) return true;

  return false;
}

/**
 * Convert displayed response text into clean, natural spoken text
 * conveying the exact same information without reading markdown symbols or raw URLs verbatim.
 */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/https?:\/\/[^\s)]+/g, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\.\s*\./g, '.')
    .trim();
}

export function getRepeatPrompt(lang: ChatLang): string {
  if (lang === 'ta') {
    return 'மன்னிக்கவும், நீங்கள் சொன்னது தெளிவாகக் கேட்கவில்லை. தயவுசெய்து மீண்டும் ஒருமுறை தெளிவாகச் சொல்லுங்கள்.';
  }
  if (lang === 'hi') {
    return 'माफ़ कीजिए, आपकी आवाज़ स्पष्ट रूप से समझ नहीं आई। कृपया एक बार फिर से स्पष्ट बोलिए।';
  }
  return "Sorry, I couldn't hear you clearly. Could you please repeat that?";
}

const LOCAL_CAT_LABELS: Record<ChatLang, Record<string, string>> = {
  en: {
    Scholarship: 'Scholarship',
    Farmer: 'Farmer Schemes',
    'Women Welfare': 'Women Welfare',
    Startup: 'Startup & Loan',
    'Education Loan': 'Education Loan',
    'Senior Citizen': 'Senior Citizen',
    Health: 'Health & Medical',
    Housing: 'Housing Schemes',
  },
  ta: {
    Scholarship: 'உதவித்தொகை',
    Farmer: 'விவசாய திட்டங்கள்',
    'Women Welfare': 'பெண்கள் நலம்',
    Startup: 'தொழில் கடன்',
    'Education Loan': 'கல்விக் கடன்',
    'Senior Citizen': 'மூத்த குடிமக்கள்',
    Health: 'சுகாதாரம் & மருத்துவம்',
    Housing: 'வீட்டு வசதி திட்டம்',
  },
  hi: {
    Scholarship: 'छात्रवृत्ति',
    Farmer: 'किसान योजनाएं',
    'Women Welfare': 'महिला कल्याण',
    Startup: 'स्टार्टअप और लोन',
    'Education Loan': 'शिक्षा ऋण',
    'Senior Citizen': 'वरिष्ठ नागरिक',
    Health: 'स्वास्थ्य और चिकित्सा',
    Housing: 'आवास योजनाएं',
  },
};

function getSchemeMatchList(query: string, targetLang: ChatLang): Scheme[] {
  const lower = query.toLowerCase();
  const queryWords = lower
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3 && !GENERIC_QUERY_WORDS.has(w));
  const latinWords = lower.split(/[^a-z0-9]+/).filter(Boolean);
  const intents = detectIntentMatches(query).filter((i) => i !== 'greeting');

  const scored = schemes
    .map((s) => {
      const loc = getLocalizedScheme(s, targetLang);
      let score = 0;

      if (intents.includes(s.category.toLowerCase())) score += 5;

      for (const tag of s.tags) {
        if (matchesKeyword(lower, latinWords, tag)) score += 3;
      }

      const nameWords = `${s.name} ${loc.name}`.toLowerCase();
      for (const w of queryWords) {
        if (w.length > 3 && nameWords.includes(w)) score += 4;
      }

      return { scheme: s, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) return scored.map((item) => item.scheme);

  // If this was purely a greeting, don't force unrelated scheme matches
  if (intents.length === 0 && detectIntentMatches(query).includes('greeting')) {
    return [];
  }

  // Broader check across localized overview/shortDescription using non-generic words
  return schemes.filter((s) => {
    const loc = getLocalizedScheme(s, targetLang);
    const hay = `${s.name} ${s.category} ${s.shortDescription} ${loc.name} ${loc.shortDescription}`.toLowerCase();
    return queryWords.some((w) => hay.includes(w));
  });
}

/**
 * Generates an accurate, natural response in the exact same language as the user's input
 * (`ta`, `hi`, or `en`), including regional Tamil dialects, slang, Tanglish, and Hinglish.
 */
export function buildLocalizedChatReply(query: string, targetLang: ChatLang): string {
  const intents = detectIntentMatches(query);
  const matched = getSchemeMatchList(query, targetLang);

  // Greeting-only input
  if (matched.length === 0 && intents.includes('greeting')) {
    if (targetLang === 'ta') {
      return 'வணக்கம்! நான் உங்கள் SchemeAI உதவியாளர். விவசாயம், கல்வி உதவித்தொகை, பெண்கள் நலன், தொழில் கடன், மருத்துவக் காப்பீடு, முதியோர் ஓய்வூதியம் அல்லது வீட்டு வசதித் திட்டங்கள் பற்றி சாதாரணமாகத் தமிழிலோ அல்லது பேச்சு வழக்கிலோ கேட்கலாம். உங்களுக்கு என்ன உதவி வேண்டும்?';
    }
    if (targetLang === 'hi') {
      return 'नमस्ते! मैं आपका SchemeAI सहायक हूँ। आप मुझसे किसान योजनाओं, छात्रवृत्ति, महिला कल्याण, व्यापार लोन, स्वास्थ्य बीमा, वरिष्ठ नागरिक पेंशन या आवास योजनाओं के बारे में पूछ सकते हैं। मैं आपकी कैसे मदद कर सकता हूँ?';
    }
    return "Hello! I'm SchemeAI, your government schemes assistant. You can ask me about farmer schemes, scholarships, women welfare, startup loans, education loans, senior citizen pensions, health insurance, or housing schemes. How can I help you today?";
  }

  // No matches found
  if (matched.length === 0) {
    if (targetLang === 'ta') {
      return 'மன்னிக்கவும், நீங்கள் கேட்டதற்கு நேரடியான திட்டம் கிடைக்கவில்லை. "விவசாயிக்கு என்ன திட்டம் இருக்கு", "காலேஜ் ஸ்காலர்ஷிப் வேணும்", "தொழில் தொடங்க கடன்", "ஆஸ்பத்திரி காப்பீடு" அல்லது "வீடு கட்ட உதவி" என்று கேட்டுப் பாருங்கள்.';
    }
    if (targetLang === 'hi') {
      return 'क्षमा करें, आपके प्रश्न के लिए सटीक योजना नहीं मिली। कृपया "किसान योजनाएं", "छात्रवृत्ति", "व्यापार लोन", "स्वास्थ्य बीमा", "पेंशन" या "आवास योजना" जैसे विषयों पर पूछें।';
    }
    return 'I could not find an exact matching scheme for that query. Try asking about farmer schemes, scholarships, women welfare, startup loans, education loans, senior citizen pensions, health insurance, or housing schemes.';
  }

  const top = matched.slice(0, 3);
  const catMap = LOCAL_CAT_LABELS[targetLang];

  if (targetLang === 'ta') {
    let reply = `உங்கள் கேள்விக்குப் பொருந்தும் ${top.length} அரசு திட்டங்கள் இதோ:\n\n`;
    top.forEach((s, i) => {
      const loc = getLocalizedScheme(s, 'ta');
      const cat = catMap[s.category] || s.category;
      reply += `${i + 1}. **${loc.name}** (${cat})\n${loc.shortDescription}\nமுக்கிய நன்மை: ${loc.benefits[0]}\n\n`;
    });
    reply += 'இதில் எந்தத் திட்டத்தின் தகுதி, ஆவணங்கள் அல்லது விண்ணப்பிக்கும் முறை பற்றி மேலும் தெரிந்துகொள்ள விரும்புகிறீர்கள்?';
    return reply;
  }

  if (targetLang === 'hi') {
    let reply = `आपके प्रश्न के अनुसार ये ${top.length} उपयुक्त सरकारी योजनाएं हैं:\n\n`;
    top.forEach((s, i) => {
      const loc = getLocalizedScheme(s, 'hi');
      const cat = catMap[s.category] || s.category;
      reply += `${i + 1}. **${loc.name}** (${cat})\n${loc.shortDescription}\nमुख्य लाभ: ${loc.benefits[0]}\n\n`;
    });
    reply += 'क्या आप इनमें से किसी योजना की पात्रता, दस्तावेज़ या आवेदन प्रक्रिया के बारे में और जानना चाहते हैं?';
    return reply;
  }

  let reply = `Based on your question, here are ${top.length} relevant scheme${top.length > 1 ? 's' : ''}:\n\n`;
  top.forEach((s, i) => {
    const cat = catMap[s.category] || s.category;
    reply += `${i + 1}. **${s.name}** (${cat})\n${s.shortDescription}\nKey benefit: ${s.benefits[0]}\n\n`;
  });
  reply += 'Would you like to know the eligibility, required documents, or application steps for any of these?';
  return reply;
}
