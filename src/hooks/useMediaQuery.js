import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether a media query matches, kept current.
 *
 * For the cases CSS cannot reach: a layout that changes which state the
 * component is in, not just how it is styled. Everything else should be a
 * breakpoint class.
 */
const useMediaQuery = (query) => {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};

export default useMediaQuery;
