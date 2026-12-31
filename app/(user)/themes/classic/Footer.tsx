"use client";

import Link from "next/link";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, XIcon, YoutubeIcon } from "./icons";
import { useSettings } from "../../../lib/settings";

const socialIcons = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  x: XIcon,
  youtube: YoutubeIcon,
} as const;

export function ClassicFooter() {
  const settings = useSettings();
  const socialKeys = Object.keys(socialIcons) as (keyof typeof socialIcons)[];

  return (
    <footer className="c-footer">
      <div className="c-footer__top">
        <div className="c-footer__brand">
          <Link className="c-footer__logo" href="/">
            <span>{settings.brand}</span>
          </Link>
          <div className="c-footer__social">
            {socialKeys.map((key) => {
              const Icon = socialIcons[key];
              return (
                <a key={key} href={settings.social[key] || "#"} aria-label={key}>
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>

        <div className="c-footer__col">
          <h3>{settings.shopTitle}</h3>
          <ul>
            {settings.shopLinks.map((link) => (
              <li key={link.label}><Link href={link.href || "/"}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="c-footer__col">
          <h3>{settings.helpTitle}</h3>
          <ul>
            {settings.helpLinks.map((link) => (
              <li key={link.label}><Link href={link.href || "/"}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="c-footer__col c-footer__contact">
          <h3>{settings.contactTitle}</h3>
          <address>
            <p><PinIcon /> {settings.address}</p>
            <p><PhoneIcon /> <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a></p>
            <p><MailIcon /> <a href={`mailto:${settings.email}`}>{settings.email}</a></p>
          </address>
        </div>
      </div>

      <div className="c-footer__bottom">
        <ul className="c-footer__legal">
          {settings.legalLinks.map((link) => (
            <li key={link.label}><Link href={link.href || "/"}>{link.label}</Link></li>
          ))}
        </ul>
        <div className="c-footer__payments" aria-label="Accepted payment methods">
          {settings.payments.map((payment) => (
            <span key={payment}>{payment}</span>
          ))}
        </div>
        <p className="c-footer__copy">© {new Date().getFullYear()} {settings.copyright}</p>
      </div>
    </footer>
  );
}