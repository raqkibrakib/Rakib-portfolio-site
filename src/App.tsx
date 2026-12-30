import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { CmsProvider, useCms } from './context/CmsContext';
import ErrorBoundary from './components/ErrorBoundary';
import AdminDashboardModal from './components/AdminDashboardModal';
import SidebarNav from './components/SidebarNav';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import PromoReelSection from './components/PromoReelSection';
import ServicesSection from './components/ServicesSection';
import SkillsSection from './components/SkillsSection';
import PortfolioSection from './components/PortfolioSection';
import InteractiveFeaturesSection from './components/InteractiveFeaturesSection';
import AwesomeShowcaseSection from './components/AwesomeShowcaseSection';
import ClientProcessSection from './components/ClientProcessSection';
import TestimonialsSection from './components/TestimonialsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import FloatingQuickActions from './components/FloatingQuickActions';
import ProjectModal from './components/ProjectModal';
import PackageOrderModal, { PackageOrderDraft } from './components/PackageOrderModal';
import {
  NAV_ITEMS,
  PortfolioProject,
  SectionId,
  ServiceItem,
} from './data/portfolioData';
import { SelectedPackageSnapshot } from './utils/portfolioLogic';
import {
  buildSeoJsonLdPayload,
  resolveAbsoluteAssetUrl,
  resolveCanonicalUrl,
} from './utils/seoLogic';

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function PortfolioAppShell() {
  const { t } = useLanguage();
  const { config } = useCms();
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [inquiryService, setInquiryService] = useState<string>('');
  const [inquiryBudget, setInquiryBudget] = useState<string>('');
  const [inquiryMessage, setInquiryMessage] = useState<string>('');
  const [inquiryPackage, setInquiryPackage] = useState<SelectedPackageSnapshot | null>(null);
  const [packageOrderDraft, setPackageOrderDraft] = useState<PackageOrderDraft | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const runtimeUrl = `${origin}${window.location.pathname}`;
    const canonicalUrl = resolveCanonicalUrl(config.seo.canonicalUrl, runtimeUrl);
    const ogImage = resolveAbsoluteAssetUrl(config.seo.ogImageUrl, origin);

    document.title = config.seo.siteTitle;
    upsertMetaTag('name', 'description', config.seo.metaDescription);
    upsertMetaTag('name', 'keywords', config.seo.keywords);
    upsertMetaTag('name', 'author', config.contactInfo.fullName);
    upsertMetaTag('name', 'robots', config.seo.robots);

    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag('property', 'og:title', config.seo.ogTitle);
    upsertMetaTag('property', 'og:description', config.seo.ogDescription);
    upsertMetaTag('property', 'og:site_name', config.seo.siteName);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', config.seo.ogTitle);
    upsertMetaTag('name', 'twitter:description', config.seo.ogDescription);
    upsertMetaTag('name', 'twitter:image', ogImage);

    let jsonLdScript = document.getElementById('seo-jsonld') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'seo-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(
      buildSeoJsonLdPayload({
        seo: config.seo,
        contactInfo: config.contactInfo,
        services: config.services,
        projects: config.projects,
        canonicalUrl,
        origin,
      })
    );
  }, [config.seo, config.contactInfo, config.services, config.projects]);

  const handleNavigate = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId);
          }
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(pct);
      setShowBackToTop(scrollTop > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelectService = (service: ServiceItem) => {
    setInquiryService(service.title);
    setInquiryBudget('');
    setInquiryMessage('');
    setInquiryPackage(null);
    handleNavigate('contact');
  };

  const handleInquireProject = (project: PortfolioProject) => {
    setSelectedProject(null);
    setInquiryService(
      project.category === 'WooCommerce'
        ? 'WooCommerce E-commerce Websites'
        : project.category === 'Landing Page'
          ? 'Landing Page Design'
          : 'Business Website Development'
    );
    setInquiryBudget('');
    setInquiryMessage(`Hi Rakib, I'd like a website similar to "${project.title}".`);
    setInquiryPackage(null);
    handleNavigate('contact');
  };

  const handleApplyEstimate = (
    serviceTitle: string,
    budgetLabel: string,
    summaryText: string,
    packageDetails?: SelectedPackageSnapshot | null
  ) => {
    setInquiryService(serviceTitle);
    setInquiryBudget(budgetLabel);
    setInquiryMessage(summaryText);
    setInquiryPackage(packageDetails ?? null);
    handleNavigate('contact');
  };

  const handleOrderPackage = (
    serviceTitle: string,
    budgetLabel: string,
    summaryText: string,
    packageDetails?: SelectedPackageSnapshot | null
  ) => {
    if (packageDetails) {
      setPackageOrderDraft({
        service: serviceTitle,
        budget: budgetLabel,
        message: summaryText,
        packageDetails,
      });
      return;
    }
    handleApplyEstimate(serviceTitle, budgetLabel, summaryText, null);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Reading Progress Bar (Compositor scaleX) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full w-full bg-[#E21B70] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      {/* Subtle ambient mouse-tracking spotlight (desktop only) */}
      <div aria-hidden="true" className="pointer-spotlight hidden lg:block" />

      <SidebarNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenSearch={() => setPaletteOpen(true)}
      />

      <main className="lg:pl-[250px]">
        <HeroSection onNavigate={handleNavigate} />
        <AboutSection onNavigate={handleNavigate} />
        <PromoReelSection onNavigate={handleNavigate} />
        <ServicesSection
          onSelectService={handleSelectService}
          onSelectPackage={handleOrderPackage}
        />
        <SkillsSection />
        <PortfolioSection
          onOpenProject={setSelectedProject}
          onInquireGig={handleOrderPackage}
        />
        <InteractiveFeaturesSection onApplyEstimate={handleApplyEstimate} />
        <AwesomeShowcaseSection onApplyBlueprint={handleApplyEstimate} />
        <ClientProcessSection onNavigate={handleNavigate} />
        <TestimonialsSection />
        <ContactSection
          preselectedService={inquiryService}
          preselectedBudget={inquiryBudget}
          preselectedMessage={inquiryMessage}
          preselectedPackage={inquiryPackage}
          onClearPackage={() => setInquiryPackage(null)}
        />
        <Footer onNavigate={handleNavigate} />
      </main>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            whileHover={{ y: -2, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => handleNavigate('home')}
            aria-label={t.backToTop}
            className="fixed bottom-[76px] right-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E21B70]/60 bg-white text-[#E21B70] shadow-lg hover:bg-[#E21B70] hover:text-white transition-colors"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquireProject={handleInquireProject}
      />

      <PackageOrderModal
        orderDraft={packageOrderDraft}
        onClose={() => setPackageOrderDraft(null)}
      />

      <FloatingQuickActions
        onOpenSearch={() => setPaletteOpen(true)}
        onNavigate={handleNavigate}
        onApplyInquiry={(serviceTitle, budgetLabel, summaryText) =>
          handleApplyEstimate(serviceTitle, budgetLabel, summaryText, null)
        }
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenProject={setSelectedProject}
      />

      <AdminDashboardModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <LanguageProvider>
            <CmsProvider>
              <PortfolioAppShell />
            </CmsProvider>
          </LanguageProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
