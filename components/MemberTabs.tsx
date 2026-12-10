"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

// My Membership works like an app on a phone: its screens sit behind a tab bar fixed to the bottom
// of the screen, as in the Dokram member app (membership-system, MobileAppShell). On larger
// screens the same tabs are an ordinary sub-menu under the page header.

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>
);

const tabs = [
  { href: "/membership/account", label: "Home", icon: icon(<><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11h13V9" /><path d="M10 20v-6h4v6" /></>) },
  { href: "/membership/account/pay", label: "Pay", icon: icon(<><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10.5h18" /><path d="M7 15h4" /></>), pay: true },
  { href: "/membership/account/activity", label: "Activity", icon: icon(<><path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" /><path d="M9 8.5h6M9 12h6" /></>) },
  { href: "/membership/account/profile", label: "Profile", icon: icon(<><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" /></>) },
];

const noSubscription = () => () => {};

function TabLinks({ className, canPay }: { className: string; canPay: boolean }) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {tabs.filter((tab) => canPay || !tab.pay).map((tab) => (
        <li key={tab.href}>
          <Link href={tab.href} aria-current={pathname === tab.href ? "page" : undefined}>
            <span className="member-tab__icon">{tab.icon}</span>
            <span className="member-tab__label">{tab.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The member screens' navigation. The phone tab bar is moved to the end of the page body: pages
 * slide in and out inside a transformed wrapper, and a fixed bar left inside it would travel with them.
 */
export function MemberTabs({ canPay = true }: { canPay?: boolean }) {
  // False while rendering on the server and hydrating, true once the page is live in the browser.
  const live = useSyncExternalStore(noSubscription, () => true, () => false);

  return (
    <>
      <nav className="subnav member-tabs" aria-label="My Membership">
        <div className="container">
          <TabLinks className="member-tabs__list" canPay={canPay} />
        </div>
      </nav>
      {live ? createPortal(
        <nav className="member-tabbar" aria-label="My Membership">
          <TabLinks className="member-tabbar__list" canPay={canPay} />
        </nav>,
        document.body,
      ) : null}
    </>
  );
}
