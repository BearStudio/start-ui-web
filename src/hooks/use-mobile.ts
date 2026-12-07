import { useMediaQuery } from '@/hooks/use-media-query';

export const useIsMobile = (breakpoint = 768) =>
  useMediaQuery(`only screen and (max-width : ${breakpoint}px)`);
