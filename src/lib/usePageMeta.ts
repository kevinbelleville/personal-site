import { useEffect } from 'react';

const SITE_NAME = 'Kevin Belleville';
const DEFAULT_DESCRIPTION =
  'Kevin Belleville makes playful little things for the browser, shoots 35mm film, and jots down thoughts from San Francisco.';

/** Sets the browser title and meta description for the current page. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description || DEFAULT_DESCRIPTION);
  }, [title, description]);
}
