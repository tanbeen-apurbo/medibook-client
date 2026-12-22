import { CalendarClock, CreditCard, Search } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Search,
    title: "Find your specialist",
    description:
      "Search by name, specialty, clinic or fee. Compare experience, verified status and real patient ratings side by side.",
  },
  {
    number: "02",
    icon: CalendarClock,
    title: "Choose a time that fits",
    description:
      "See the doctor's real weekly schedule, pick an open slot and tell them why you're visiting. The slot is held the moment you confirm.",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Pay securely & get confirmed",
    description:
      "Complete payment through Stripe Checkout. Once your doctor approves the request, your visit is confirmed and your receipt is ready.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-16 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            How MediBook works
          </span>
          <h2 className="section-title mt-3">
            Three calm steps from <span className="text-gradient italic">search</span> to
            care
          </h2>
          <p className="section-lead mx-auto">
            No phone tag, no paper forms. Just a clear path to your next
            appointment.
          </p>
        </div>

        <div className="relative mt-12">
          {/* dashed line connecting the steps on desktop */}
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-[54px] hidden border-t-2 border-dashed border-brand/30 lg:block"
          />

          <ol className="relative grid gap-5 lg:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="card card-hover relative z-10 flex flex-col items-center px-7 pb-8 pt-9 text-center"
                >
                  <span className="absolute -top-3 right-6 rounded-full border border-brand/25 bg-surface-2 px-3 py-1 font-display text-xs font-bold tracking-widest text-brand-strong">
                    STEP {step.number}
                  </span>

                  <span className="grid h-[72px] w-[72px] place-items-center rounded-[1.5rem] gradient-soft text-brand-strong shadow-[0_12px_28px_-14px_rgba(204,140,5,.7)] ring-1 ring-brand/20">
                    <Icon className="h-7 w-7" />
                  </span>

                  <h3 className="mt-6 font-display text-2xl font-semibold text-text">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
