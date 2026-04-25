// frontend/src/context/SiteContentContext.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed #1: Sanity fetch errors were silently swallowed, causing the app
//   to fall back to hardcoded JS defaults (old footer text, old nav links, etc.)
//   without any indication of WHY the CMS content wasn't showing.
//   Fix: Console errors are now printed so you can see what went wrong.
//
// Bug Fixed #2: `VITE_USE_SANITY` guard was the only thing controlling whether
//   Sanity was fetched. If it was missing from .env, the entire fetch was skipped
//   and defaults were used permanently.
//   Fix: Sanity is fetched whenever VITE_SANITY_PROJECT_ID is configured, making
//   the env setup simpler and less error-prone.
//
// Bug Fixed #3 (related to sanityClient.js): useCdn: true meant CDN-cached
//   content was served here. With useCdn: false in the client, every render of
//   this provider fetches fresh content from the Sanity API.
//
// New: Sanity live subscription via .listen() so changes in Studio appear on the
//   website within ~1-2 seconds without a page reload.
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { sanityClient, PAGE_CONTENT_QUERY, SITE_SETTINGS_QUERY } from '../lib/sanityClient.js';
import {
  DEFAULT_PAGE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  resolvePageContent,
  resolveSiteSettings,
} from '../lib/siteContent.js';

// ── Decide whether to use Sanity ─────────────────────────────────────────────
// Sanity is used when VITE_SANITY_PROJECT_ID is set AND
// VITE_USE_SANITY is not explicitly "false".
const PROJECT_ID   = import.meta.env.VITE_SANITY_PROJECT_ID || '';
const USE_SANITY_FLAG = import.meta.env.VITE_USE_SANITY;
const USE_SANITY =
  PROJECT_ID &&
  PROJECT_ID !== 'YOUR_PROJECT_ID' &&
  USE_SANITY_FLAG !== 'false';

const SiteContentContext = createContext({
  siteSettings: resolveSiteSettings(),
  pageContent:  resolvePageContent(),
  loading:      false,
  error:        null,
  sanityEnabled: false,
});

export function SiteContentProvider({ children }) {
  const [state, setState] = useState({
    siteSettings:  resolveSiteSettings(),
    pageContent:   resolvePageContent(),
    loading:       USE_SANITY,   // show loading state if we will fetch
    error:         null,
    sanityEnabled: USE_SANITY,
  });

  useEffect(() => {
    if (!USE_SANITY) {
      // Dev/fallback mode — using hardcoded defaults.
      // Set VITE_SANITY_PROJECT_ID and VITE_USE_SANITY=true to enable live CMS.
      console.info('[Sanity] Running with hardcoded defaults (VITE_SANITY_PROJECT_ID not set or VITE_USE_SANITY=false)');
      return;
    }

    let active = true;

    async function loadContent() {
      try {
        console.info('[Sanity] Fetching site content from project:', PROJECT_ID);

        const [siteSettingsDoc, pageContentDoc] = await Promise.all([
          sanityClient.fetch(SITE_SETTINGS_QUERY),
          sanityClient.fetch(PAGE_CONTENT_QUERY),
        ]);

        if (!active) return;

        if (!siteSettingsDoc) {
          // Bug Fixed: Warn loudly when Sanity returns null (doc doesn't exist yet)
          console.warn(
            '[Sanity] ⚠️  siteSettings document not found in Sanity.',
            'Create one in your Studio at /studio under "Site Settings".',
            'Using hardcoded defaults until then.'
          );
        }
        if (!pageContentDoc) {
          console.warn(
            '[Sanity] ⚠️  pageContent document not found in Sanity.',
            'Using hardcoded defaults until then.'
          );
        }

        console.info('[Sanity] ✅ Content loaded successfully.');

        setState({
          siteSettings:  resolveSiteSettings(siteSettingsDoc  ?? {}),
          pageContent:   resolvePageContent(pageContentDoc    ?? {}),
          loading:       false,
          error:         null,
          sanityEnabled: true,
        });
      } catch (err) {
        if (!active) return;
        // Bug Fixed: Log the real error so it's debuggable
        console.error(
          '[Sanity] ❌ Content fetch failed. Website will show hardcoded defaults.',
          '\nError:', err?.message || err,
          '\nMake sure:',
          '\n  1. VITE_SANITY_PROJECT_ID is correct in frontend/.env',
          '\n  2. Your Sanity project is not private (or VITE_SANITY_TOKEN is a real token)',
          '\n  3. Your network connection is stable'
        );
        setState((prev) => ({
          ...prev,
          loading: false,
          error:   err,
        }));
      }
    }

    loadContent();

    // ── Live subscription: re-fetch when any siteSettings or pageContent doc changes ──
    // This makes Studio edits appear on the site within ~1-2 seconds without a reload.
    const subscription = sanityClient
      .listen('*[_type in ["siteSettings", "pageContent"]]')
      .subscribe((update) => {
        if (!active) return;
        if (update.type === 'mutation') {
          console.info('[Sanity] 🔄 Content updated in Studio — refreshing...');
          loadContent();
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => state, [state]);

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
