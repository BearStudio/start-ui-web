import 'react';

declare module 'react' {
  interface CSSProperties {
    /** CSS custom properties, read by Tailwind classes such as `w-(--width)` */
    [key: `--${string}`]: string | number | undefined;
  }
}
