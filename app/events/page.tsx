import { titleCase } from "@/lib/text";
import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { Chronicle } from "@/components/Chronicle";
import { Bleed } from "@/components/Bleed";
import { NextSteps } from "@/components/NextSteps";
import { PageHeader } from "@/components/PageHeader";
import { getCmsEvents } from "@/lib/cms";
import { eventStatus, eventsIntro, featuredEvent, pastEventsIntro, recentEvents } from "@/lib/events";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Events", eventsIntro.intro[0], "/events");

// Re-rendered every minute so events published from the studio appear, and status labels stay current.
export const revalidate = 60;

const gallery = [
  { src: "/media/events/public-practice-congregation-side.jpg", alt: "A gathered community seated beneath ceremonial canopies", objectPosition: "50% 50%" },
  { src: "/media/events/teacher-during-public-teaching.jpg", alt: "A Buddhist teacher smiling during a public teaching", objectPosition: "50% 30%" },
  { src: "/media/events/ceremonial-offering-procession.jpg", alt: "Practitioners carrying sacred objects and white ceremonial scarves", objectPosition: "45% 50%" },
];

export default async function EventsPage() {
  // Events published from the studio sit with the recent events, in date order.
  const published = (await getCmsEvents()).map(({ record }) => record);
  const recent = [...recentEvents, ...published].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader
        eyebrow={eventsIntro.eyebrow}
        title={eventsIntro.title}
        lead={eventsIntro.intro}
        crumbs={[{ name: "Events", path: "/events" }]}
        cover={{ src: "/media/events/public-practice-congregation-front.jpg", objectPosition: "50% 72%" }}
        aside={
          <nav aria-label="On this page">
            <ul className="page-index">
              <li><a href="#featured">Featured Event<Arrow direction="down" /></a></li>
              <li><a href="#recent">Recent Events<Arrow direction="down" /></a></li>
              <li><a href="#chronicle">Past Events, Year by Year<Arrow direction="down" /></a></li>
            </ul>
          </nav>
        }
      />

      <section className="section section--brand" id="featured" aria-labelledby="featured-title">
        <div className="container">
          <h2 className="eyebrow" id="featured-title">Featured Event</h2>
          <Link className="featured-event" href={`/events/${featuredEvent.slug}`}>
            <div className="featured-event__when">
              <time dateTime={featuredEvent.date}>{featuredEvent.dateLabel}</time>
              <span>{featuredEvent.label}</span>
              <span className="status">{eventStatus(featuredEvent)}</span>
            </div>
            <div className="featured-event__copy">
              <h3>{titleCase(featuredEvent.title)}</h3>
              {featuredEvent.summary.map((text) => <p key={text}>{text}</p>)}
              <span className="cue">View event<Arrow /></span>
            </div>
          </Link>
        </div>
      </section>

      <section className="section" id="recent" aria-labelledby="recent-title">
        <div className="container rail">
          <div className="rail__head">
            <h2 id="recent-title">Recent Events</h2>
          </div>
          <ol className="rail__body event-list">
            {recent.map((event) => (
              <li key={event.slug}>
                <Link href={`/events/${event.slug}`}>
                  <time dateTime={event.date}>{event.dateLabel}</time>
                  <span className="event-list__label">{event.label}</span>
                  <strong>{titleCase(event.title)}</strong>
                  {event.summary[0] ? <span className="event-list__text">{event.summary[0]}</span> : null}
                  <span className="cue">View event<Arrow /></span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Bleed images={gallery} caption="Public practice: the gathered community, a teacher during a public teaching, and sacred objects carried in procession." />

      <section className="section" id="chronicle" aria-labelledby="chronicle-title">
        <div className="container">
          <div className="section-head section-head--wide">
            <h2 id="chronicle-title">{titleCase(pastEventsIntro.title)}</h2>
            <p>{pastEventsIntro.intro}</p>
          </div>
          <Chronicle />
        </div>
      </section>

      <NextSteps exclude="/events" />
    </>
  );
}
