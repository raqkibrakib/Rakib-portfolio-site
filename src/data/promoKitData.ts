export interface EmbeddedYoutubeVideo {
  id: 'full' | 'short';
  youtubeId: string;
  badge: string;
  title: string;
  subtitle: string;
  aspectClass: string;
  maxWidthClass: string;
  embedUrl: string;
  watchUrl: string;
  platforms: string;
}

export interface PromoCaptionItem {
  id: string;
  platform: string;
  lang: 'en' | 'bn';
  title: string;
  body: string;
}

export const EMBEDDED_YOUTUBE_VIDEOS: EmbeddedYoutubeVideo[] = [
  {
    id: 'full',
    youtubeId: 'CcmZyPk3rrg',
    badge: '16:9 Full Video',
    title: 'বাংলা প্রমো ভিডিও (YouTube Landscape)',
    subtitle: 'সাইটের About Me সেকশনের নিচে ডিফল্ট Full Video হিসেবে embed করা আছে।',
    aspectClass: 'aspect-[16/9]',
    maxWidthClass: 'w-full',
    embedUrl: 'https://www.youtube-nocookie.com/embed/CcmZyPk3rrg?rel=0&modestbranding=1',
    watchUrl: 'https://youtu.be/CcmZyPk3rrg',
    platforms: 'YouTube · Website Showcase · Facebook Feed · LinkedIn',
  },
  {
    id: 'short',
    youtubeId: '6mb3IOfpy2Q',
    badge: '9:16 YouTube Short',
    title: 'বাংলা শর্ট রিল (YouTube Shorts)',
    subtitle: 'সাইটের Short Reel ট্যাবে vertical মোবাইল ফ্রেমে embed করা আছে।',
    aspectClass: 'aspect-[9/16]',
    maxWidthClass: 'max-w-[290px]',
    embedUrl: 'https://www.youtube-nocookie.com/embed/6mb3IOfpy2Q?rel=0&modestbranding=1',
    watchUrl: 'https://youtube.com/shorts/6mb3IOfpy2Q',
    platforms: 'YouTube Shorts · Website Short Reel Tab · Instagram / TikTok',
  },
];

export const PROMO_CAPTIONS: PromoCaptionItem[] = [
  {
    id: 'fb-ig-en',
    platform: 'Facebook / Instagram Reels',
    lang: 'en',
    title: 'High-Converting Reel Caption',
    body: `Need a website that actually brings clients? 🚀

I build fast, mobile-ready websites for businesses worldwide — using both WordPress / Elementor Pro AND custom code (React, Next.js, Node.js, Firebase & MongoDB).

✅ Landing Pages — starting at $25+
✅ Business & Corporate Websites — starting at $80+
✅ WooCommerce Stores & Custom Web Apps — starting at $120+
⚡ 95+ Google PageSpeed · Unlimited Revisions · 14-Day Free Support

DM me or message on WhatsApp to start your project today!
📲 WhatsApp: +880 1611-165083
📧 raqkibrony@gmail.com
🔗 Fiverr: https://www.fiverr.com/s/WeovgYd

#WordPressDeveloper #WebDesign #ElementorPro #WooCommerce #ReactJS #NextJS #FreelanceDeveloper #BusinessWebsite #WebDevelopment`,
  },
  {
    id: 'fb-ig-bn',
    platform: 'Facebook / Instagram Reels',
    lang: 'bn',
    title: 'বাংলা প্রমো ক্যাপশন',
    body: `আপনার ব্যবসার জন্য একটি প্রফেশনাল, ফাস্ট ও মোবাইল-ফ্রেন্ডলি ওয়েবসাইট দরকার? 🚀

আমি WordPress ও Elementor Pro এর পাশাপাশি কাস্টম কোডিং (HTML, CSS, JavaScript, React, Next.js, Node.js, Firebase ও MongoDB) দিয়েও আধুনিক ওয়েবসাইট ও ওয়েব অ্যাপ তৈরি করি।

✅ ল্যান্ডিং পেজ — $25 থেকে শুরু
✅ বিজনেস ও কর্পোরেট ওয়েবসাইট — $80 থেকে শুরু
✅ WooCommerce স্টোর ও কাস্টম কোড ওয়েব অ্যাপ — $120 থেকে শুরু
⚡ ৯৫+ পেজস্পিড · আনলিমিটেড রিভিশন · ১৪ দিনের ফ্রি সাপোর্ট

আজই আপনার প্রজেক্ট শুরু করতে ইনবক্স করুন অথবা WhatsApp-এ নক দিন!
📲 WhatsApp: +880 1611-165083
📧 raqkibrony@gmail.com
🔗 Fiverr: https://www.fiverr.com/s/WeovgYd

#WordPressBangladesh #WebDesignerBD #CustomWebsite #ReactDeveloper #WooCommerce #FreelancerBD #DigitalBusiness`,
  },
  {
    id: 'linkedin-en',
    platform: 'LinkedIn / Fiverr Post',
    lang: 'en',
    title: 'Authority & Client Trust Post',
    body: `Your website has less than 3 seconds to convince a visitor to stay.

Over the past 5+ years, I've delivered 120+ websites across 18+ countries (5.0★ Fiverr rating) — helping businesses launch faster sites that convert better.

What I build:
• Custom WordPress & Elementor Pro websites (easy zero-code editing)
• High-converting WooCommerce stores (Stripe / PayPal ready)
• Custom-coded full-stack web apps with React, Next.js, Node.js & MongoDB
• Speed optimization (95+ PageSpeed) & on-page SEO

Looking for a reliable web developer for your next launch or redesign? Send a DM or book directly:
📲 WhatsApp: +880 1611-165083
🔗 Fiverr: https://www.fiverr.com/s/WeovgYd

#WebDevelopment #WordPress #React #NextJS #Ecommerce #SaaS #Freelancing`,
  },
  {
    id: 'whatsapp-bn',
    platform: 'WhatsApp Status / DM',
    lang: 'bn',
    title: 'ছোট WhatsApp স্ট্যাটাস / মেসেজ',
    body: `প্রফেশনাল WordPress, WooCommerce বা কাস্টম কোড ওয়েবসাইট (React / Next.js) লাগলে সরাসরি মেসেজ করুন! ✅ ৯৫+ স্পিড ✅ মোবাইল ফ্রেন্ডলি ✅ দ্রুত ডেলিভারি। প্যাকেজ শুরু মাত্র $25 থেকে। 📲 WhatsApp: +880 1611-165083`,
  },
];
