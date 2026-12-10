import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { SectionHead } from "@/components/Editorial";
import { MemberTabs } from "@/components/MemberTabs";
import { PageHeader } from "@/components/PageHeader";
import { currentMember } from "@/lib/member";
import { canPay, longDate, memberLine, money, monthSpan, sentDate, sentLabel } from "@/lib/member-format";

export const metadata: Metadata = { title: "Activity", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Everything that has moved: payments the member has sent, and the receipts the committee has issued. */
export default async function MemberActivityPage() {
  const result = await currentMember();
  if (result.state !== "found") redirect("/membership/account");
  const { member } = result;
  const payable = canPay(member);

  return (
    <div className="member-app">
      <PageHeader
        eyebrow="My Membership"
        title="Activity"
        lead={memberLine(member)}
        crumbs={[{ name: "Membership", path: "/membership" }, { name: "My membership", path: "/membership/account" }, { name: "Activity", path: "/membership/account/activity" }]}
      />
      <MemberTabs canPay={payable} />

      <section className="section section--tight" aria-labelledby="sent-title">
        <div className="container rail">
          <div className="rail__head">
            <SectionHead id="sent-title" title="Payments you have sent" />
          </div>
          <div className="rail__body">
            {member.submissions.length ? (
              <ul className="ledger ledger--sent">
                {member.submissions.map((submission) => (
                  <li key={submission.code} data-status={submission.status}>
                    <span className="ledger__main">
                      <strong>{money(submission.amount)}</strong>
                      <span>Sent {sentDate(submission.sentAt)} · {submission.code}</span>
                      {submission.status === "rejected" && submission.note ? <span className="ledger__note">{submission.note}</span> : null}
                    </span>
                    <span className="ledger__status">{sentLabel[submission.status]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note">You have not sent a payment from this page yet.</p>
            )}
            {payable ? <div className="actions member-actions"><Link className="button button--ghost" href="/membership/account/pay">Send payment<Arrow /></Link></div> : null}
          </div>
        </div>
      </section>

      <section className="section section--band section--tight" aria-labelledby="receipts-title">
        <div className="container rail">
          <div className="rail__head">
            <SectionHead id="receipts-title" title="Receipts" />
          </div>
          <div className="rail__body">
            {member.receipts.length ? (
              <ul className="ledger">
                {member.receipts.map((receipt) => (
                  <li key={receipt.receiptNo}>
                    <span className="ledger__main">
                      <strong>{receipt.receiptNo}</strong>
                      <span>{longDate(receipt.paidOn)} · {monthSpan(receipt.fromMonth, receipt.toMonth)}</span>
                    </span>
                    <span className="ledger__amount">{money(receipt.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note">No receipts yet. A receipt appears here once the committee records your contribution.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
