export type ChatLang = 'en' | 'bn';

export type ChatSender = 'bot' | 'user';

export type ChatActionType =
  | 'navigate_packages'
  | 'navigate_portfolio'
  | 'navigate_redesign_lab'
  | 'navigate_contact'
  | 'open_inquiry_form'
  | 'open_whatsapp'
  | 'open_fiverr';

export interface ChatAction {
  labelEn: string;
  labelBn: string;
  type: ChatActionType;
  prefillService?: string;
  prefillBudget?: string;
  prefillMessage?: string;
}

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  text: string;
  timestamp: string;
  actions?: ChatAction[];
  ticketId?: string;
  showInquiryPrompt?: boolean;
}

export interface ChatQuickReply {
  id: string;
  labelEn: string;
  labelBn: string;
  promptEn: string;
  promptBn: string;
}

export interface ChatInquiryInput {
  name: string;
  email: string;
  message: string;
}

export interface StoredChatInquiry extends ChatInquiryInput {
  ticketId: string;
  createdAt: string;
}

export type ChatIntent =
  | 'greeting'
  | 'pricing'
  | 'ecommerce'
  | 'speed'
  | 'custom_code'
  | 'timeline'
  | 'revisions'
  | 'portfolio'
  | 'contact'
  | 'inquiry'
  | 'fallback';

export const QUICK_REPLIES: ChatQuickReply[] = [
  {
    id: 'pricing',
    labelEn: 'Pricing & Packages',
    labelBn: 'প্যাকেজ ও দাম',
    promptEn: 'What are your website packages and pricing?',
    promptBn: 'আপনার ওয়েবসাইট প্যাকেজ ও দাম কত?',
  },
  {
    id: 'ecommerce',
    labelEn: 'E-Commerce Store',
    labelBn: 'ই-কমার্স স্টোর',
    promptEn: 'Can you build a WooCommerce or online store with bKash/card?',
    promptBn: 'বিকাশ ও কার্ডসহ একটি ই-কমার্স স্টোর বানাতে পারবেন?',
  },
  {
    id: 'speed',
    labelEn: 'Speed Optimization',
    labelBn: 'স্পিড অপ্টিমাইজেশন',
    promptEn: 'How fast can you make my WordPress website?',
    promptBn: 'আমার ওয়েবসাইট কত দ্রুত লোড করা যাবে?',
  },
  {
    id: 'webapp',
    labelEn: 'Custom Web App',
    labelBn: 'কাস্টম ওয়েব অ্যাপ',
    promptEn: 'Do you build custom React, Next.js & Node.js apps?',
    promptBn: 'আপনি কি React, Next.js ও Node.js কাস্টম অ্যাপ বানান?',
  },
  {
    id: 'timeline',
    labelEn: 'Delivery Time',
    labelBn: 'ডেলিভারি সময়',
    promptEn: 'How many days does it take to finish a site?',
    promptBn: 'একটি ওয়েবসাইট বানাতে কত দিন সময় লাগে?',
  },
  {
    id: 'inquiry',
    labelEn: 'Leave Inquiry',
    labelBn: 'মেসেজ পাঠান',
    promptEn: 'I want to send a project inquiry.',
    promptBn: 'আমি একটি প্রজেক্ট ইনকোয়ারি পাঠাতে চাই।',
  },
];

export function formatChatTime(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return 'Now';
  }
}

export function createMessageId(prefix: string = 'msg'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createTicketId(): string {
  const num = 1000 + Math.floor(Math.random() * 9000);
  return `#INQ-${num}`;
}

export function createWelcomeMessage(lang: ChatLang): ChatMessage {
  return {
    id: 'welcome_msg',
    sender: 'bot',
    text:
      lang === 'bn'
        ? 'আসসালামু আলাইকুম! আমি রাকিবের অ্যাসিস্ট্যান্ট চ্যাট। ওয়েবসাইটের দাম, ই-কমার্স, স্পিড বা নতুন প্রজেক্ট নিয়ে যেকোনো প্রশ্ন করুন — আমি সাথে সাথেই উত্তর দিচ্ছি!'
        : "Hi! Welcome to Rakib's portfolio chat. Ask about pricing, WordPress/Elementor, WooCommerce stores, custom React apps, or leave a quick inquiry below!",
    timestamp: formatChatTime(),
    actions: [
      {
        labelEn: 'Leave Inquiry',
        labelBn: 'ইনকোয়ারি পাঠান',
        type: 'open_inquiry_form',
      },
      {
        labelEn: 'Chat on WhatsApp',
        labelBn: 'WhatsApp চ্যাট',
        type: 'open_whatsapp',
      },
    ],
  };
}

export function detectChatIntent(rawText: string): ChatIntent {
  const text = rawText.toLowerCase().trim();

  if (
    /\b(inquir(?:y|ies)|quotes?|hire|book|orders?|project briefs?|leave a message|callbacks?|start a project)\b/.test(
      text
    ) ||
    /ইনকোয়ারি|অর্ডার|হায়ার|কোট|মেসেজ পাঠা|কাজ দিতে|বানাতে চাই|প্রজেক্ট শুরু/.test(text)
  ) {
    return 'inquiry';
  }

  if (
    /\b(prices?|pricing|costs?|budgets?|packages?|rates?|charges?|fees?|dollars?|taka|bdt|how much|\$)\b/.test(
      text
    ) ||
    /দাম|খরচ|প্যাকেজ|টাকা|বাজেট|চার্জ|কত লাগবে/.test(text)
  ) {
    return 'pricing';
  }

  if (
    /\b(ecommerce|e-commerce|woocommerce|woo|shops?|stores?|bkash|nagad|stripe|paypal|checkout|carts?|products?)\b/.test(
      text
    ) ||
    /ই-কমার্স|দোকান|স্টোর|বিকাশ|নগদ|শপ|প্রোডাক্ট/.test(text)
  ) {
    return 'ecommerce';
  }

  if (
    /\b(speed|fast|slow|pagespeed|lighthouse|seo|gtmetrix|lcp|cache|webp|optimize|optimization)\b/.test(
      text
    ) ||
    /স্পিড|স্লো|ফাস্ট|গতি|দ্রুত|অপ্টিমাইজ/.test(text)
  ) {
    return 'speed';
  }

  if (
    /\b(react|next\.?js|nextjs|node|firebase|mongodb|custom code|custom coded|web apps?|dashboards?|apis?|typescript)\b/.test(
      text
    ) ||
    /কাস্টম|কোড|অ্যাপ|ড্যাশবোর্ড/.test(text)
  ) {
    return 'custom_code';
  }

  if (
    /\b(time|timeline|days?|how long|deadlines?|deliver(?:y|ies)|deliver|urgent|turnaround)\b/.test(
      text
    ) ||
    /সময়|কত দিন|ডেলিভারি|তারিখ|আর্জেন্ট/.test(text)
  ) {
    return 'timeline';
  }

  if (
    /\b(revisions?|support|maintenance|edits?|updates?|training|guarantees?|backups?|after launch)\b/.test(
      text
    ) ||
    /রিভিশন|সাপোর্ট|মেইনটেন্যান্স|এডিট|পরিবর্তন/.test(text)
  ) {
    return 'revisions';
  }

  if (
    /\b(portfolio|examples?|samples?|previous|work|demos?|showcase|projects?|case stud(?:y|ies)|videos?)\b/.test(
      text
    ) ||
    /পোর্টফোলিও|কাজ|উদাহরণ|স্যাম্পল|ডেমো|ভিডিও/.test(text)
  ) {
    return 'portfolio';
  }

  if (
    /\b(contact|emails?|phone|calls?|whatsapp|fiverr|numbers?|location|address|dhaka)\b/.test(
      text
    ) ||
    /যোগাযোগ|ইমেইল|ফোন|নাম্বার|হোয়াটসঅ্যাপ|ফাইভার|ঠিকানা/.test(text)
  ) {
    return 'contact';
  }

  if (
    /^(hi|hello|hey|salam|assalamu|good morning|good evening|yo|hola)\b/.test(text) ||
    /হাই|হ্যালো|সালাম/.test(text)
  ) {
    return 'greeting';
  }

  return 'fallback';
}

export function buildSimulatedReply(userText: string, lang: ChatLang): ChatMessage {
  const intent = detectChatIntent(userText);
  const isBn = lang === 'bn';

  let text = '';
  let actions: ChatAction[] = [];
  let showInquiryPrompt = false;

  switch (intent) {
    case 'greeting':
      text = isBn
        ? 'হ্যালো! 😊 আমি আপনাকে কীভাবে সাহায্য করতে পারি? আপনার বিজনেস ওয়েবসাইট, ই-কমার্স স্টোর বা স্পিড অপ্টিমাইজেশন নিয়ে জানতে পারেন।'
        : 'Hello! 😊 Happy to help. Tell me what kind of website you need—WordPress/Elementor, WooCommerce store, redesign, or a custom web app!';
      actions = [
        { labelEn: 'View Packages', labelBn: 'প্যাকেজ দেখুন', type: 'navigate_packages' },
        { labelEn: 'Leave Inquiry', labelBn: 'ইনকোয়ারি পাঠান', type: 'open_inquiry_form' },
      ];
      break;

    case 'pricing':
      text = isBn
        ? 'আমাদের স্বচ্ছ প্যাকেজ:\n• Basic (৩ পেজ): $80 — ৩ দিন\n• Standard (৪–৫ পেজ + স্টোর): $120 — ৫ দিন\n• Premium (৮–১০ পেজ ফুল স্যুট): $220 — ৭ দিন\n• Landing Page: $25 থেকে শুরু!'
        : 'Here are Rakib’s transparent packages:\n• Basic (up to 3 pages): $80 · 3 days\n• Standard (4–5 pages + starter store): $120 · 5 days\n• Premium (8–10 pages Elementor Pro suite): $220 · 7 days\n• High-converting Landing Page starts at $25.';
      actions = [
        { labelEn: 'Compare Packages', labelBn: 'প্যাকেজ তুলনা', type: 'navigate_packages' },
        { labelEn: 'Order on Fiverr', labelBn: 'Fiverr অর্ডার', type: 'open_fiverr' },
      ];
      break;

    case 'ecommerce':
      text = isBn
        ? 'অবশ্যই! WooCommerce বা কাস্টম কোডে সম্পূর্ণ অনলাইন স্টোর বানিয়ে দিই — bKash, Nagad, Stripe/PayPal পেমেন্ট, কুপন, ইনভেন্টরি ও অর্ডার ট্র্যাকিংসহ ($120 থেকে শুরু, ৬–১০ দিন)।'
        : 'Yes! Rakib builds fast WooCommerce & custom online stores with Stripe, PayPal, bKash/Nagad checkout, coupons, inventory control, and order tracking starting at $120 (6–10 days).';
      actions = [
        { labelEn: 'See ROI Calculator', labelBn: 'ROI ক্যালকুলেটর', type: 'navigate_redesign_lab' },
        {
          labelEn: 'Start Store Inquiry',
          labelBn: 'স্টোর ইনকোয়ারি',
          type: 'open_inquiry_form',
          prefillService: 'WooCommerce E-commerce Websites',
        },
      ];
      break;

    case 'speed':
      text = isBn
        ? 'প্রতিটি সাইট ৯৫+ Google PageSpeed স্ট্যান্ডার্ডে অপ্টিমাইজ করা হয় — WebP ইমেজ, লাইটওয়েট Elementor DOM, ক্যাশিং ও স্ক্রিপ্ট ক্লিনআপের মাধ্যমে লোড টাইম ১ সেকেন্ডের আশেপাশে নিয়ে আসি!'
        : 'Every site targets 95+ Google PageSpeed using WebP compression, critical asset preloading, server caching, and clean DOM tuning—turning slow 6s sites into ~1s mobile experiences.';
      actions = [
        { labelEn: 'Try Before/After Slider', labelBn: 'Before/After দেখুন', type: 'navigate_redesign_lab' },
        { labelEn: 'Leave Inquiry', labelBn: 'ইনকোয়ারি পাঠান', type: 'open_inquiry_form' },
      ];
      break;

    case 'custom_code':
      text = isBn
        ? 'WordPress-এর পাশাপাশি React, Next.js, TypeScript, Node.js, Tailwind CSS ও Firebase/MongoDB দিয়ে কাস্টম ওয়েব অ্যাপ, অ্যাডমিন ড্যাশবোর্ড এবং API সিস্টেম তৈরি করি।'
        : 'Beyond WordPress & Elementor Pro, Rakib builds full custom-coded websites and web apps using React, Next.js, TypeScript, Node.js, Tailwind CSS, Firebase, and MongoDB—complete with dashboards and auth.';
      actions = [
        { labelEn: 'View Portfolio', labelBn: 'পোর্টফোলিও দেখুন', type: 'navigate_portfolio' },
        { labelEn: 'Leave Inquiry', labelBn: 'ইনকোয়ারি পাঠান', type: 'open_inquiry_form' },
      ];
      break;

    case 'timeline':
      text = isBn
        ? 'গড় ডেলিভারি সময়:\n• ল্যান্ডিং পেজ: ২–৩ দিন\n• বিজনেস সাইট: ৪–৬ দিন\n• ই-কমার্স স্টোর: ৬–১০ দিন\n• কাস্টম ওয়েব অ্যাপ: ১০–১৮ দিন।\nপ্রতিটি ধাপে লাইভ প্রিভিউ লিংক দেওয়া হয়!'
        : 'Typical turnaround:\n• Landing page: 2–3 days\n• Business website: 4–6 days\n• E-commerce store: 6–10 days\n• Custom web app: 10–18 days.\nYou get live staging links to review progress early.';
      actions = [
        { labelEn: 'Leave Inquiry', labelBn: 'প্রজেক্ট শুরু করুন', type: 'open_inquiry_form' },
        { labelEn: 'Order on Fiverr', labelBn: 'Fiverr অর্ডার', type: 'open_fiverr' },
      ];
      break;

    case 'revisions':
      text = isBn
        ? 'কাজ চলাকালীন আনলিমিটেড রিভিশন দেওয়া হয় এবং লঞ্চের পর ১৪ দিনের ফ্রি সাপোর্ট ও সহজ এডিটিং গাইড থাকে, যাতে কোড ছাড়াই নিজেই টেক্সট, ছবি ও প্রোডাক্ট বদলাতে পারেন।'
        : 'You get unlimited revisions during the build, 14 days of free post-launch support, and a zero-code editing walkthrough so you can update text, prices, and products effortlessly.';
      actions = [
        { labelEn: 'View Packages', labelBn: 'প্যাকেজ দেখুন', type: 'navigate_packages' },
        { labelEn: 'Chat on WhatsApp', labelBn: 'WhatsApp চ্যাট', type: 'open_whatsapp' },
      ];
      break;

    case 'portfolio':
      text = isBn
        ? 'পোর্টফোলিও সেকশনে বিজনেস, রেস্টুরেন্ট, ই-কমার্স ও কাস্টম অ্যাপের লাইভ কেস স্টাডি রয়েছে। নিচের বাটনে ক্লিক করে সরাসরি দেখুন!'
        : 'You can browse verified WordPress, WooCommerce, Restaurant, and Custom Web App case studies right inside the Portfolio section below.';
      actions = [
        { labelEn: 'Open Portfolio', labelBn: 'পোর্টফোলিও দেখুন', type: 'navigate_portfolio' },
        { labelEn: 'Try Redesign Lab', labelBn: 'রিডিজাইন ল্যাব', type: 'navigate_redesign_lab' },
      ];
      break;

    case 'contact':
      text = isBn
        ? 'রাকিব সাধারণত ১ ঘণ্টার মধ্যে রিপ্লাই দেন! সরাসরি WhatsApp-এ চ্যাট করতে পারেন, Fiverr-এ অর্ডার করতে পারেন, অথবা এখানেই আপনার নাম ও ইমেইল রেখে যেতে পারেন।'
        : 'Rakib typically replies within 1 hour! You can message him directly on WhatsApp, order safely on Fiverr, or leave your inquiry right inside this chat.';
      actions = [
        { labelEn: 'Chat on WhatsApp', labelBn: 'WhatsApp চ্যাট', type: 'open_whatsapp' },
        { labelEn: 'Leave Inquiry', labelBn: 'মেসেজ রেখে যান', type: 'open_inquiry_form' },
      ];
      break;

    case 'inquiry':
      text = isBn
        ? 'দারুণ! নিচের ছোট ফর্মে আপনার নাম, ইমেইল এবং প্রজেক্টের বিবরণ লিখে পাঠান — এটি ইনকোয়ারি হিসেবে সেভ হবে এবং রাকিব দ্রুত যোগাযোগ করবেন।'
        : 'Awesome! Fill out the quick inquiry card right below with your name, email, and project details. I will log a ticket reference and you can also jump straight to WhatsApp or the contact form.';
      showInquiryPrompt = true;
      break;

    default:
      text = isBn
        ? 'ধন্যবাদ আপনার প্রশ্নের জন্য! এটি আরও ভালোভাবে বুঝতে আমি আপনার জন্য একটি দ্রুত ইনকোয়ারি ফর্ম খুলে দিয়েছি — অথবা চাইলে সরাসরি WhatsApp-এ রাকিবের সাথে কথা বলুন।'
        : 'Thanks for reaching out! To make sure Rakib gives you an accurate quote and timeline, drop your details in the quick inquiry card below or message him directly on WhatsApp.';
      showInquiryPrompt = true;
      actions = [
        { labelEn: 'Chat on WhatsApp', labelBn: 'WhatsApp চ্যাট', type: 'open_whatsapp' },
        { labelEn: 'Contact Section', labelBn: 'কন্টাক্ট ফর্ম', type: 'navigate_contact' },
      ];
      break;
  }

  return {
    id: createMessageId('bot'),
    sender: 'bot',
    text,
    timestamp: formatChatTime(),
    actions,
    showInquiryPrompt,
  };
}

export interface ChatInquiryValidation {
  valid: boolean;
  error?: string;
}

export function validateChatInquiry(
  input: ChatInquiryInput,
  lang: ChatLang = 'en'
): ChatInquiryValidation {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    return {
      valid: false,
      error: lang === 'bn' ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your name (at least 2 characters).',
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      error: lang === 'bn' ? 'সঠিক ইমেইল ঠিকানা লিখুন।' : 'Please enter a valid email address.',
    };
  }
  if (message.length < 8) {
    return {
      valid: false,
      error:
        lang === 'bn'
          ? 'প্রজেক্ট সম্পর্কে অন্তত ১ লাইন লিখুন।'
          : 'Please add a short project note (at least 8 characters).',
    };
  }

  return { valid: true };
}
