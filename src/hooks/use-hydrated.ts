import { useSyncExternalStore } from 'react';
import { doNothing } from 'remeda';

const emptySubscribe = () => doNothing();

export const useHydrated = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
