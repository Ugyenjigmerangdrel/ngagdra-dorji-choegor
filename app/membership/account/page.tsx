import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { SectionHead, TextLink } from "@/components/Editorial";
import { MemberSignIn } from "@/components/MemberSignIn";
import { MemberTabs } from "@/components/MemberTabs";
import { PageHeader } from "@/components/PageHeader";
import { currentMember, type Member } from "@/lib/member";
import { canPay, memberLine, monthDate, monthName } from "@/lib/member-format";

export const metadata: Metadata = { title: "My membership", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const crumbs = [{ name: "Membership", path: "/membership" }, { name: "My membership", path: "/membership/account" }];

/** The twelve months ending with the current one, oldest first, each marked received, not received or not due. */
function lastTwelve(member: Member) {
  const end = monthDate(member.currentMonth);
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - (11 - index), 1));
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const due = member.startMonth !== null && month >= member.startMonth && (member.endMonth === null || month <= member.endMonth);
    const state = member.paidMonths.includes(month) ? "paid" : due ? "due" : "none";
    return { month, state } as const;
  });
}

const stateText = { paid: "received", due: "not yet received", none: "not due" } as const;

export default async function MemberAccountPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const result = await currentMember();

  if (result.state !== "found") {
    return (
      <>
        <PageHeader
          eyebrow="Membership"
          title="My membership"
          lead="See your Member ID and the months your contribution has been received."
          crumbs={crumbs}
        />
        <section className="section" aria-labelledby="open-title">
          <div className="container rail">
            <div className="rail__head">
              <SectionHead id="open-title" title="Open my membership" />
              <TextLink href="/membership#register" className="text-link--small">Not a member yet? Register</TextLink>
            </div>
            <div className="rail__body">
              {result.state === "rate_limited" ? <p className="form-notice" role="status">Too many attempts. Please try again in an hour, or contact the committee.</p> : null}
              {result.state === "unavailable" ? <p className="form-notice" role="status">Your membership could not be opened just now. Please try again in a little while.</p> : null}
              <MemberSignIn />
            </div>
          </div>
        </section>
      </>
    );
  }

  const { member } = result;
  const { sent } = await searchParams;
  const months = lastTwelve(member);
  const paidNow = member.paidMonths.includes(member.currentMonth);
  const ahead = member.paidThrough !== null && member.paidThrough > member.currentMonth;
  const current = member.status === "active" || member.status === "pending";
  const payable = canPay(member);
  const showMonths = member.startMonth !== null || member.paidMonths.length > 0;
  // A payment the member has sent and the committee has not yet recorded.
  const waiting = member.submissions.find((submission) => submission.status !== "rejected") ?? null;

  return (
    <div className="member-app">
      <PageHeader eyebrow="My Membership" title={member.name} lead={memberLine(member)} crumbs={crumbs} />
      <MemberTabs canPay={payable} />

      <section className="section section--tight" aria-labelledby="month-title">
        <div className="container rail">
          <div className="rail__head">
            <SectionHead id="month-title" eyebrow="This month" title={monthName(member.currentMonth)} />
          </div>
          <div className="rail__body">
            {sent ? <p className="form-notice" role="status">Payment sent. Your reference is {sent}. The committee will check it against your screenshot.</p> : null}
            {member.status === "pending" ? (
              <p className="member-now">Your registration is waiting for the committee to verify it.</p>
            ) : !current ? (
              <p className="member-now">Your membership is not active at present. Please contact the committee.</p>
            ) : paidNow ? (
              <p className="member-now member-now--paid">Contribution received. Thank you.</p>
            ) : waiting ? (
              <p className="member-now">{waiting.status === "verified" ? "Payment checked. Your receipt will follow." : "Payment sent. Waiting for the committee to check it."}</p>
            ) : (
              <p className="member-now">Contribution not yet received.</p>
            )}
            {ahead ? <p className="note">Paid up to {monthName(member.paidThrough!)}.</p> : null}
            {payable ? (
              <div className="actions member-actions">
                {paidNow || waiting
                  ? <Link className="button button--ghost" href="/membership/account/pay">Send another payment<Arrow /></Link>
                  : <Link className="button" href="/membership/account/pay">Send payment<Arrow /></Link>}
              </div>
            ) : null}

            {showMonths ? (
              <>
                <ol className="months" aria-label="Last 12 months">
                  {months.map(({ month, state }, index) => (
                    <li key={month} data-state={state}>
                      <span className="months__mark" aria-hidden="true">
                        {state === "paid" ? <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 5" /></svg> : null}
                      </span>
                      <span className="months__name">{monthName(month, "short")}</span>
                      <span className="months__year">{index === 0 || month.endsWith("-01") ? month.slice(0, 4) : ""}</span>
                      <span className="months__state">, {stateText[state]}</span>
                    </li>
                  ))}
                </ol>
                <p className="months__key" aria-hidden="true"><span data-state="paid">Received</span><span data-state="due">Not yet received</span></p>
              </>
            ) : null}
            {member.submissions.length || member.receipts.length ? <TextLink href="/membership/account/activity" className="text-link--small member-more">Payments sent and receipts</TextLink> : null}
          </div>
        </div>
      </section>
    </div>
  );
}
