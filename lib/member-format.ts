import type { Member } from "@/lib/member";

// Shared wording and formatting for the My Membership screens (Home, Activity, Profile).

export const statusLabel: Record<Member["status"], string> = {
  pending: "Pending verification",
  active: "Active",
  inactive: "Inactive",
  suspended: "Suspended",
  resigned: "Resigned",
};

export const sentLabel = { pending: "Being checked", verified: "Checked", rejected: "Not accepted" } as const;

export const monthDate = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1));

export const monthName = (month: string, form: "long" | "short" = "long") =>
  monthDate(month).toLocaleDateString("en-GB", form === "long" ? { month: "long", year: "numeric", timeZone: "UTC" } : { month: "short", timeZone: "UTC" });

export const longDate = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const sentDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Thimphu" });

export const money = (amount: number) => `Nu. ${amount.toLocaleString("en-IN")}`;

/** "November 2026", or "July – October 2026" for a receipt that covers several months. */
export function monthSpan(from: string, to: string) {
  if (from === to) return monthName(to);
  return `${monthDate(from).toLocaleDateString("en-GB", from.slice(0, 4) === to.slice(0, 4) ? { month: "long", timeZone: "UTC" } : { month: "long", year: "numeric", timeZone: "UTC" })} – ${monthName(to)}`;
}

/** Whether the member may send a payment at all. */
export const canPay = (member: Member) => member.status !== "suspended" && member.status !== "resigned";

/** The line under a member screen's title: "ND-00008 · Nu. 150 a month · Active". */
export const memberLine = (member: Member) => `${member.code} · ${money(member.monthlyAmount)} a month · ${statusLabel[member.status]}`;
