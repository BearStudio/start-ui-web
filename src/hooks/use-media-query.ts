import { useCallback, useSyncExternalStore } from 'react';

const getServerSnapshot = () => false;

export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onStoreChange: () => unknown) => {
      const matchMedia = window.matchMedia(query);

      matchMedia.addEventListener('change', onStoreChange);
      return () => {
        matchMedia.removeEventListener('change', onStoreChange);
      };
    },
    [query]
  );

  const getSnapshot = () => window.matchMedia(query).matches;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
