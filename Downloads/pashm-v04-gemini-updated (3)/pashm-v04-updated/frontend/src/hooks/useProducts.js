/**
 * useProducts — fetches products from Sanity CMS.
 * Falls back to static data if Sanity is unavailable.
 *
 * HOW IT WORKS:
 *   - Reads VITE_USE_SANITY env var (set to "true" in .env to enable)
 *   - When Sanity is enabled, fetches from your project and filters by category
 *   - Fallback to local static data if fetch fails
 */

import { useState, useEffect } from 'react';
import { TSHIRTS, POLOS } from '../data/products.js';
import { sanityClient, ALL_PRODUCTS_QUERY } from '../lib/sanityClient.js';

// Reads from .env — set VITE_USE_SANITY=true to enable Sanity
const USE_SANITY = import.meta.env.VITE_USE_SANITY === 'true';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    if (!USE_SANITY) {
      setProducts([...TSHIRTS, ...POLOS]);
      setLoading(false);
      return;
    }

    sanityClient.fetch(ALL_PRODUCTS_QUERY)
      .then((data) => {
        setProducts(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[Sanity] Failed to fetch products:', err);
        setError(err);
        // Fallback to static data so the site never breaks
        setProducts([...TSHIRTS, ...POLOS]);
        setLoading(false);
      });
  }, []);

  const tshirts = products.filter(p => p.category === 'tshirts');
  const polos   = products.filter(p => p.category === 'polos');

  return { products, tshirts, polos, loading, error };
}
