import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { sanityClient, PAGE_CONTENT_QUERY, SITE_SETTINGS_QUERY } from '../lib/sanityClient.js';
import {
  resolvePageContent,
  resolveSiteSettings,
} from '../lib/siteContent.js';

const PROJECT_ID      = import.meta.env.VITE_SANITY_PROJECT_ID || '';
const USE_SANITY_FLAG = import.meta.env.VITE_USE_SANITY;
const USE_SANITY =
  PROJECT_ID &&
  PROJECT_ID !== 'YOUR_PROJECT_ID' &&
  USE_SANITY_FLAG !== 'false';

// Poll every 8 seconds when live subscription is unavailable
const POLL_MS = 8_000;

const SiteContentContext = createContext({
  siteSettings:  resolveSiteSettings(),
  pageContent:   resolvePageContent(),
  loading:       false,
  error:         null,
  sanityEnabled: false,
});

export function SiteContentProvider({ children }) {
  const [state, setState] = useState({
    siteSettings:  resolveSiteSettings(),
    pageContent:   resolvePageContent(),
    loading:       USE_SANITY,
    error:         null,
    sanityEnabled: USE_SANITY,
  });

  const activeRef  = useRef(true);
  const pollRef    = useRef(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (!USE_SANITY) {
      console.info('[Sanity] Hardcoded defaults (set VITE_SANITY_PROJECT_ID to enable CMS)');
      return;
    }

    activeRef.current = true;

    async function loadContent() {
      if (loadingRef.current) return;
      loadingRef.current = true;
      try {
        const [siteSettingsDoc, pageContentDoc] = await Promise.all([
          sanityClient.fetch(SITE_SETTINGS_QUERY),
          sanityClient.fetch(PAGE_CONTENT_QUERY),
        ]);

        if (!activeRef.current) return;

        if (!siteSettingsDoc) console.warn('[Sanity] siteSettings doc missing — create it in Studio');
        if (!pageContentDoc)  console.warn('[Sanity] pageContent doc missing — create it in Studio');

        console.info('[Sanity] Content loaded successfully.');

        setState({
          siteSettings:  resolveSiteSettings(siteSettingsDoc  ?? {}),
          pageContent:   resolvePageContent(pageContentDoc    ?? {}),
          loading:       false,
          error:         null,
          sanityEnabled: true,
        });
      } catch (err) {
        if (!activeRef.current) return;
        console.error('[Sanity] Fetch failed:', err?.message || err);
        setState((prev) => ({ ...prev, loading: false, error: err }));
      } finally {
        loadingRef.current = false;
      }
    }

    function startPolling() {
      if (pollRef.current) return;
      console.info('[Sanity] Polling every', POLL_MS / 1000, 'seconds — live updates unavailable');
      pollRef.current = setInterval(() => {
        if (activeRef.current) loadContent();
      }, POLL_MS);
    }

    loadContent();

    let subscription = null;
    try {
      const observable = sanityClient.listen(
        '*[_type in ["siteSettings", "pageContent"]]',
        {},
        { visibility: 'query', includeResult: false }
      );
      subscription = observable.subscribe({
        next(event) {
          if (!activeRef.current) return;
          if (event.type === 'mutation') {
            console.info('[Sanity] Studio change — refreshing...');
            loadContent();
          }
        },
        error(err) {
          console.warn('[Sanity] Live subscription failed, switching to polling:', err?.message || err);
          startPolling();
        },
      });
    } catch (err) {
      console.warn('[Sanity] listen() failed, switching to polling:', err?.message);
      startPolling();
    }

    return () => {
      activeRef.current = false;
      try { subscription?.unsubscribe?.(); } catch (_) {}
      if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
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