import type { PortfolioProject, ServiceItem } from '../data/portfolioData';
import type { EditableContactInfo, EditableSeo } from './cmsLogic';

export function resolveCanonicalUrl(customCanonical: string, runtimeOriginUrl: string): string {
  const trimmed = customCanonical.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (runtimeOriginUrl.startsWith('https://') || runtimeOriginUrl.startsWith('http://')) {
    return runtimeOriginUrl;
  }
  return '/';
}

export function resolveAbsoluteAssetUrl(assetPath: string, origin: string): string {
  const trimmed = assetPath.trim();
  if (!trimmed) return origin || '/';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return cleanOrigin ? `${cleanOrigin}${cleanPath}` : cleanPath;
}

export function buildSeoJsonLdPayload(params: {
  seo: EditableSeo;
  contactInfo: EditableContactInfo;
  services: ServiceItem[];
  projects: PortfolioProject[];
  canonicalUrl: string;
  origin: string;
}) {
  const { seo, contactInfo, services, projects, canonicalUrl, origin } = params;
  const serviceTypes = seo.schemaServiceType
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const fallbackServiceTypes = services.map((s) => s.title).filter(Boolean);
  const resolvedServiceTypes = serviceTypes.length > 0 ? serviceTypes : fallbackServiceTypes;
  const imageUrl = resolveAbsoluteAssetUrl(seo.ogImageUrl, origin);

  const sameAs = contactInfo.socials
    .map((s) => s.href.trim())
    .filter((href) => href.startsWith('https://') || href.startsWith('http://'));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${canonicalUrl}#website`,
        url: canonicalUrl,
        name: seo.siteName,
        description: seo.metaDescription,
        inLanguage: ['en', 'bn'],
      },
      {
        '@type': 'Person',
        '@id': `${canonicalUrl}#person`,
        name: contactInfo.fullName,
        jobTitle: 'Website Designer & WordPress Elementor Expert',
        email: contactInfo.email,
        telephone: contactInfo.phoneDisplay,
        image: imageUrl,
        url: canonicalUrl,
        sameAs,
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${canonicalUrl}#service`,
        name: `${contactInfo.fullName} — ${seo.siteName}`,
        description: seo.ogDescription || seo.metaDescription,
        url: canonicalUrl,
        image: imageUrl,
        email: contactInfo.email,
        telephone: contactInfo.phoneDisplay,
        address: {
          '@type': 'PostalAddress',
          addressLocality: contactInfo.address,
          addressCountry: 'BD',
        },
        provider: {
          '@id': `${canonicalUrl}#person`,
        },
        areaServed: 'Worldwide',
        serviceType: resolvedServiceTypes,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Featured Portfolio & Web Design Services',
          itemListElement: projects.slice(0, 8).map((project, index) => ({
            '@type': 'CreativeWork',
            position: index + 1,
            name: project.title,
            description: project.summary,
            ...(project.liveUrl ? { url: project.liveUrl } : {}),
          })),
        },
      },
    ],
  };
}
