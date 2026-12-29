import { cx } from './ui';
/** The yantra. "small" is bolder, for sizes below about 28 pixels. Always keep the centre dot: without it the shape reads as another symbol. */
export const Mark = ({ size = 40, small, className }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={small ? 5 : 3.4} strokeLinejoin="round" aria-hidden="true" className={className}>
    <circle cx="32" cy="32" r={small ? 29 : 30} /><path d="M32 6L55 45H9ZM32 58L9 19H55Z" /><circle cx="32" cy="32" r={small ? 7 : 5} fill="currentColor" stroke="none" />
  </svg>
);
export const Logo = ({ light }) => <span className={cx('flex items-center gap-2.5', light ? 'text-lime' : 'text-ink')}><Mark size={42} /><span className={cx('font-logo text-[27px] leading-none pt-1', light && 'text-white')}>Nipunantra</span></span>;
