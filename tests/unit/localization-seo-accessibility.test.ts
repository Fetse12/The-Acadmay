import { describe, it, expect } from 'vitest';
import { isSupportedLanguage, getDictionary } from '@/lib/i18n';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { getPublishedCourses } from '@/modules/catalog/application/get-catalog';

describe('Phase 6: Localization, SEO & Accessibility Suite', () => {
  it('provides complete multilingual dictionaries for English and Amharic with Oromo and Tigrinya hooks', () => {
    expect(isSupportedLanguage('en')).toBe(true);
    expect(isSupportedLanguage('am')).toBe(true);
    expect(isSupportedLanguage('om')).toBe(true);
    expect(isSupportedLanguage('ti')).toBe(true);
    expect(isSupportedLanguage('fr')).toBe(false);

    // Dictionaries must contain essential UI sections
    const en = getDictionary('en');
    const am = getDictionary('am');
    const om = getDictionary('om');
    const ti = getDictionary('ti');

    expect(en.brand.name).toContain('Timhirt Academy');
    expect(am.brand.name).toContain('ትምህርት');
    expect(om.brand.name).toContain('Timhirt Academy');
    expect(ti.brand.name).toContain('ትምህርቲ');

    // Key parity check
    const requiredSections = ['brand', 'nav', 'catalog', 'course', 'verify'] as const;
    for (const section of requiredSections) {
      expect(en[section]).toBeDefined();
      expect(am[section]).toBeDefined();
      expect(om[section]).toBeDefined();
      expect(ti[section]).toBeDefined();
    }
  });

  it('filters courses by language in the catalog', async () => {
    // English courses
    const enResult = await getPublishedCourses({ language: 'en' });
    expect(enResult).toBeDefined();
    for (const c of enResult.courses) {
      expect(c.language).toBe('en');
    }

    // Amharic courses
    const amResult = await getPublishedCourses({ language: 'am' });
    expect(amResult).toBeDefined();
    for (const c of amResult.courses) {
      expect(c.language).toBe('am');
    }
  }, 20000);

  it('generates dynamic sitemap.xml with canonical URLs and public routes', async () => {
    const sitemapEntries = await sitemap();
    expect(Array.isArray(sitemapEntries)).toBe(true);
    expect(sitemapEntries.length).toBeGreaterThan(0);

    const urls = sitemapEntries.map((e) => e.url);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://the-acadmay.vercel.app';

    expect(urls).toContain(`${baseUrl}`);
    expect(urls).toContain(`${baseUrl}/courses`);
    expect(urls).toContain(`${baseUrl}/verify`);
    expect(urls).toContain(`${baseUrl}/about`);
    expect(urls).toContain(`${baseUrl}/privacy`);
    expect(urls).toContain(`${baseUrl}/terms`);
    expect(urls).toContain(`${baseUrl}/refunds`);
  });

  it('generates robots.txt rules protecting private learner/admin routes and referencing sitemap', () => {
    const robotsRules = robots();
    expect(robotsRules.rules).toBeDefined();
    expect(robotsRules.sitemap).toContain('/sitemap.xml');

    const rules = Array.isArray(robotsRules.rules) ? robotsRules.rules[0] : robotsRules.rules;
    const disallow = Array.isArray(rules.disallow) ? rules.disallow : [rules.disallow];

    expect(disallow).toContain('/admin/');
    expect(disallow).toContain('/instructor/');
    expect(disallow).toContain('/dashboard/');
    expect(disallow).toContain('/learn/');
    expect(disallow).toContain('/api/');
  });
});
