type IconProps = { className?: string; size?: number };

const base = (size: number | undefined) => ({ width: size ?? 20, height: size ?? 20 })

export function SparkleIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l1.9 5.6L19.5 9l-5.6 1.4L12 16l-1.9-5.6L4.5 9l5.6-1.4L12 2zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z" />
    </svg>
  );
}

export function SearchIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function UserIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function HeartIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </svg>
  );
}

export function CartIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6h15l-1.7 8.5a2 2 0 0 1-2 1.5H9.3a2 2 0 0 1-2-1.5L5.2 3.5A1 1 0 0 0 4.2 3H2" /><circle cx="9" cy="20" r="1.6" /><circle cx="18" cy="20" r="1.6" />
    </svg>
  );
}

export function MenuIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

export function CloseIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CheckIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ChevronDownIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ArrowRightIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function TruckIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 17h4V5H2v12h3" />
      <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

export function MailIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function PhoneIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function PinIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function FacebookIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="currentColor">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1 .5-2 2-2h1.5V2.1C16.8 2 16 2 15.2 2 12.6 2 11 3.6 11 6.5v3H8v4h3v8.5h3Z" />
    </svg>
  );
}

export function InstagramIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" />
    </svg>
  );
}

export function XIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1.6 2h6.4l4.4 5.9ZM17.7 20h1.8L7.1 3.9H5.2Z" />
    </svg>
  );
}

export function YoutubeIcon({ className, size }: IconProps) {
  return (
    <svg className={className} {...base(size)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12s0 3.6-.5 5.3a2.8 2.8 0 0 1-2 2c-1.7.4-8.5.4-8.5.4s-6.8 0-8.5-.4a2.8 2.8 0 0 1-2-2C0 15.6 0 12 0 12s0-3.6.5-5.3a2.8 2.8 0 0 1 2-2C4.2 4.3 11 4.3 11 4.3s6.8 0 8.5.4a2.8 2.8 0 0 1 2 2C22 8.4 22 12 22 12Z" /><path d="m9.5 8.5 6 3.5-6 3.5Z" />
    </svg>
  );
}