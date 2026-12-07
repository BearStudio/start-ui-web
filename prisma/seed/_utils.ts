// Those are ANSI espace code to reverse and reset terminal print to emphase logins
// https://en.wikipedia.org/wiki/ANSI_escape_code
const REVERSE = '\u001B[7m';
const RESET = '\u001B[0m';

export function emphasis(str: string) {
  return `${REVERSE}${str}${RESET}`;
}
