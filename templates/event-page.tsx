"use client";

import { CalendarIcon, MapPinIcon } from "@plankui/icons";
import { Avatar } from "@/components/ui/avatar";
import { FaqSection } from "@/components/ui/faq-section";
import { PatternBackground } from "@/components/ui/pattern-background";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TicketPicker } from "@/components/ui/ticket-picker";

const days = [
  { id: "thu", name: "Thursday", talks: [["09:30", "Opening", "Mara Lindqvist"], ["10:15", "Forms people finish", "Tomas Reyes"], ["13:30", "Colour that survives dark mode", "Ines Okafor"], ["15:00", "Naming things in public", "Jon Halvorsen"]] },
  { id: "fri", name: "Friday", talks: [["09:30", "Designing for agents and people", "Ines Okafor"], ["11:00", "Workshop: tables on small screens", "Tomas Reyes"], ["14:00", "What we removed", "Mara Lindqvist"]] },
];
const speakers = [["Mara Lindqvist", "Design lead"], ["Tomas Reyes", "Engineer"], ["Ines Okafor", "Product designer"], ["Jon Halvorsen", "Writer"]];
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

/** `hideNav` drops the page header when a host page already provides one. */
export default function EventPageTemplate({ hideNav = false }: { hideNav?: boolean }) {
  return (
    <div className="@container min-h-full bg-paper text-ink">
      {!hideNav && (
        <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 p-4 @xl:px-8">
          <span className="font-display text-lg font-semibold">Plain Interfaces</span>
          <a href="#event-tickets" className="flex min-h-9 items-center rounded-input px-3 text-sm font-medium hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-focus">Tickets</a>
        </header>
      )}
      <main>
        <PatternBackground pattern="planks" size={128} fade="bottom" className="border-b border-rule">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 py-16 @xl:px-8 @3xl:py-24">
            <h1 className="max-w-3xl text-balance font-display text-4xl font-semibold tracking-tight @3xl:text-6xl">Two days on interfaces that explain themselves</h1>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ink-2 [&_svg]:size-4 [&_svg]:text-muted">
              <li className="flex items-center gap-2"><CalendarIcon aria-hidden />14 and 15 January 2027</li>
              <li className="flex items-center gap-2"><MapPinIcon aria-hidden />Harbour district, Oslo</li>
            </ul>
          </div>
        </PatternBackground>

        <div className="mx-auto grid max-w-5xl gap-16 px-4 py-16 @xl:px-8">
          <section aria-labelledby="event-programme" className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <h2 id="event-programme" className="text-2xl font-semibold tracking-tight">Programme</h2>
            <Tabs defaultValue="thu">
              <TabsList>{days.map((d) => <TabsTrigger key={d.id} value={d.id}>{d.name}</TabsTrigger>)}</TabsList>
              {days.map((d) => (
                <TabsContent key={d.id} value={d.id}>
                  <ol className="divide-y divide-rule">
                    {d.talks.map(([time, title, who]) => (
                      <li key={time} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 py-4 text-sm"><time className="tabular-nums text-muted">{time}</time><span className="grid gap-1"><span className="text-base font-medium">{title}</span><span className="text-muted">{who}</span></span></li>
                    ))}
                  </ol>
                </TabsContent>
              ))}
            </Tabs>
          </section>

          <section aria-labelledby="event-speakers" className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <h2 id="event-speakers" className="text-2xl font-semibold tracking-tight">Speakers</h2>
            <ul className="grid gap-6 @md:grid-cols-2">
              {speakers.map(([n, r]) => <li key={n} className="flex items-center gap-4"><Avatar fallback={initials(n)} size="lg" /><span className="grid"><span className="font-medium">{n}</span><span className="text-sm text-muted">{r}</span></span></li>)}
            </ul>
          </section>

          <section id="event-tickets" aria-labelledby="event-tickets-h" className="grid scroll-mt-8 gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <h2 id="event-tickets-h" className="text-2xl font-semibold tracking-tight">Tickets</h2>
            {/* Send the order to your own checkout here. */}
            <TicketPicker className="max-w-none" onCheckout={() => new Promise((ok) => setTimeout(ok, 800))} tiers={[
              { id: "standard", name: "Standard", description: "Both days, lunch included.", price: 14000 },
              { id: "workshop", name: "With workshop", description: "Both days and the Friday workshop.", price: 26000, left: 7 },
              { id: "online", name: "Online", description: "Live talks and the recordings.", price: 4500 },
            ]} />
          </section>
        </div>
        <FaqSection className="px-4 pb-16" title="Before you book" items={[
          { question: "Can I give my ticket to someone else?", answer: "Yes. Change the name in your order until the day before." },
          { question: "Will talks be recorded?", answer: "Yes. Everyone with a ticket gets the recordings within a week." },
          { question: "Is the venue step-free?", answer: "Yes, including the stage and the workshop room." },
        ]} />
      </main>
    </div>
  );
}
