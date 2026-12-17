import test from 'node:test';
import assert from 'node:assert/strict';
import { getDefaultCmsConfig } from './cmsLogic';
import {
  buildSeoJsonLdPayload,
  resolveAbsoluteAssetUrl,
  resolveCanonicalUrl,
} from './seoLogic';

test('resolveCanonicalUrl prefers explicit HTTPS canonical URL or falls back to runtime URL', () => {
  assert.equal(
    resolveCanonicalUrl('https://rhportfolio.com/', 'http://localhost:3000/'),
    'https://rhportfolio.com/'
  );
  assert.equal(
    resolveCanonicalUrl('', 'https://rh-portfolio.vercel.app/'),
    'https://rh-portfolio.vercel.app/'
  );
  assert.equal(resolveCanonicalUrl('javascript:alert(1)', 'https://rh-portfolio.vercel.app/'), 'https://rh-portfolio.vercel.app/');
});

test('resolveAbsoluteAssetUrl qualifies relative paths against origin', () => {
  assert.equal(
    resolveAbsoluteAssetUrl('/assets/aistudio/DSC_0446_8af702bb.JPG', 'https://rhportfolio.vercel.app'),
    'https://rhportfolio.vercel.app/assets/aistudio/DSC_0446_8af702bb.JPG'
  );
  assert.equal(
    resolveAbsoluteAssetUrl('https://cdn.example.com/og.png', 'https://rhportfolio.vercel.app'),
    'https://cdn.example.com/og.png'
  );
});

test('buildSeoJsonLdPayload generates valid WebSite, Person, and ProfessionalService @graph', () => {
  const defaults = getDefaultCmsConfig();
  const payload = buildSeoJsonLdPayload({
    seo: defaults.seo,
    contactInfo: defaults.contactInfo,
    services: defaults.services,
    projects: defaults.projects,
    canonicalUrl: 'https://rhportfolio.vercel.app/',
    origin: 'https://rhportfolio.vercel.app',
  });

  assert.equal(payload['@context'], 'https://schema.org');
  assert.equal(payload['@graph'].length, 3);
  const serviceNode = payload['@graph'][2] as {
    serviceType: string[];
    hasOfferCatalog: { itemListElement: Array<{ name: string }> };
  };
  assert.ok(defaults.seo.siteTitle.startsWith('Website Designer'));
  assert.ok(defaults.seo.keywords.toLowerCase().startsWith('website designer'));
  assert.ok(serviceNode.serviceType.includes('Website Designer'));
  assert.equal(serviceNode.hasOfferCatalog.itemListElement.length, Math.min(8, defaults.projects.length));
});
