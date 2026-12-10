import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { closeMembership } from "@/app/membership/account/actions";
import { SectionHead } from "@/components/Editorial";
import { MemberTabs } from "@/components/MemberTabs";
import { PageHeader } from "@/components/PageHeader";
import { dokram } from "@/lib/dokram";
import { currentMember } from "@/lib/member";
import { canPay, memberLine, money, monthName, statusLabel } from "@/lib/member-format";

export const metadata: Metadata = { title: "Profile", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const tel = (number: string) => `tel:${number.replace(/[^+\d]/g, "")}`;

/** The member's own record, how to reach the committee, and signing out of this device. */
export default async function MemberProfilePage() {
  const result = await currentMember();
  if (result.state !== "found") redirect("/membership/account");
  const { member } = result;
  const { contacts } = dokram;

  return (
    <div className="member-app">
      <PageHeader
        eyebrow="My Membership"
        title="Profile"
        lead={memberLine(member)}
        crumbs={[{ name: "Membership", path: "/membership" }, { name: "My membership", path: "/membership/account" }, { name: "Profile", path: "/membership/account/profile" }]}
      />
      <MemberTabs canPay={canPay(member)} />

      <section className="section section--tight" aria-labelledby="record-title">
        <div className="container rail">
          <div className="rail__head">
            <SectionHead id="record-title" title="Your membership" />
          </div>
          <div className="rail__body">
            <dl className="facts">
              <div><dt>Name</dt><dd>{member.name}</dd></div>
              <div><dt>Member ID</dt><dd>{member.code}</dd></div>
              <div><dt>Monthly Contribution</dt><dd>{money(member.monthlyAmount)}</dd></div>
              <div><dt>Status</dt><dd>{statusLabel[member.status]}</dd></div>
              {member.startMonth ? <div><dt>Contributing Since</dt><dd>{monthName(member.startMonth)}</dd></div> : null}
            </dl>
            <p className="note form-note">To change your details, please contact the committee.</p>
          </div>
        </div>
      </section>

      <section className="section section--band section--tight" aria-labelledby="help-title">
        <div className="container rail">
          <div className="rail__head">
            <SectionHead id="help-title" title="Something not right?" />
          </div>
          <div className="rail__body">
            <dl className="facts">
              <div><dt>Phone No.</dt><dd>{contacts.phones.map((phone, index) => <span key={phone}>{index ? " / " : ""}<a className="inline-link" href={tel(phone)}>{phone}</a></span>)}</dd></div>
              <div><dt>Email Address</dt><dd><a className="inline-link" href={`mailto:${contacts.email}`}>{contacts.email}</a></dd></div>
              <div><dt>Telegram Group</dt><dd><a className="inline-link" href={contacts.telegram} target="_blank" rel="noopener noreferrer">{contacts.telegram.replace(/^https:\/\//, "")}</a></dd></div>
            </dl>
            <form action={closeMembership} className="member-signout">
              <button className="button button--ghost" type="submit">Sign out on this device</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
