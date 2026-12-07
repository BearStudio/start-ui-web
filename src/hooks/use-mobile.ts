import { useMediaQuery } from '@/hooks/use-media-query';

export function useIsMobile(breakpoint = 768) {
  return useMediaQuery(`only screen and (max-width : ${breakpoint}px)`);
}
