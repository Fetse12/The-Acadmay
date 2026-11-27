import { describe, it, expect } from 'vitest';
import manifest from '@/app/manifest';
import fs from 'fs';
import path from 'path';

describe('Phase 5: Performance, Mobile & Low-Data Mode Suite', () => {
  it('serves valid PWA web manifest with required properties', () => {
    const pwaManifest = manifest();
    expect(pwaManifest.name).toBe('Timhirt Academy');
    expect(pwaManifest.short_name).toBe('Timhirt');
    expect(pwaManifest.start_url).toBe('/dashboard');
    expect(pwaManifest.display).toBe('standalone');
    expect(pwaManifest.theme_color).toBe('#1D3557');
    expect(pwaManifest.background_color).toBe('#FCFBF7');
    expect(pwaManifest.icons?.length).toBeGreaterThan(0);
  });

  it('provides service worker script for offline document caching', () => {
    const swPath = path.join(process.cwd(), 'public', 'sw.js');
    expect(fs.existsSync(swPath)).toBe(true);

    const swContent = fs.readFileSync(swPath, 'utf-8');
    expect(swContent).toContain('CACHE_NAME');
    expect(swContent.toLowerCase()).toContain('stale-while-revalidate');
    expect(swContent).toContain('self.addEventListener(\'fetch\'');
  });

  it('configures remote image optimization in next.config.ts', async () => {
    const configPath = path.join(process.cwd(), 'next.config.ts');
    expect(fs.existsSync(configPath)).toBe(true);

    const configContent = fs.readFileSync(configPath, 'utf-8');
    expect(configContent).toContain('remotePatterns');
    expect(configContent).toContain('X-Frame-Options');
    expect(configContent).toContain('X-Content-Type-Options');
  });
});
