"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

const FAQS = [
  {
    question: "How do I book an appointment on MediBook?",
    answer:
      "Create a free account, browse or search for a doctor, open their profile and click Book appointment. Choose an available date and time, describe your reason for visiting, and confirm. Your appointment is saved as Pending until the doctor reviews it.",
  },
  {
    question: "When do I pay, and how is payment secured?",
    answer:
      "You can pay from your appointments page once the booking is created. Payment goes through Stripe Checkout, so your card details never touch MediBook. The server verifies the payment with Stripe before your appointment is marked Paid.",
  },
  {
    question: "How do I know my appointment is confirmed?",
    answer:
      "After payment, the doctor still needs to approve the request. You can follow every change from your dashboard: Pending, Approved, Completed or Cancelled. We also show a notification in your account whenever the status changes.",
  },
  {
    question: "Can I cancel or reschedule an appointment?",
    answer:
      "You can cancel a Pending or Approved appointment directly from your appointments page and the time slot is released immediately. To change the time, cancel the old booking and create a new one for the slot you prefer.",
  },
  {
    question: "Are the doctors on MediBook verified?",
    answer:
      "Yes. A doctor creates a profile, adds qualifications, experience, hospital and availability, and our admin team reviews it before the profile becomes visible in search. Profiles that are not verified cannot be booked.",
  },
  {
    question: "Can I leave a review?",
    answer:
      "Reviews are open only after a completed visit. This keeps ratings honest and tied to real appointments. You can edit or remove your own review at any time from your dashboard.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="container-page py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Good to know
          </span>
          <h2 className="section-title mt-3">
            Questions, <span className="text-gradient italic">answered</span>
          </h2>
          <p className="section-lead">
            Everything about booking, paying and managing your visits. Still
            unsure? Email us at{" "}
            <a
              href="mailto:hello@medibook.health"
              className="font-semibold text-brand-strong underline decoration-brand/40 underline-offset-4"
            >
              hello@medibook.health
            </a>
            .
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={item.question}
                className={`overflow-hidden rounded-3xl border transition-all duration-300 ${
                  isOpen
                    ? "border-brand/40 bg-surface shadow-card"
                    : "border-border bg-surface/70 hover:border-border-strong"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-[15px] font-bold text-text">
                    {item.question}
                  </span>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                      isOpen
                        ? "gradient-primary text-[#1f1707]"
                        : "bg-surface-2 text-brand-strong"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>

                <div
                  id={`faq-answer-${index}`}
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 text-sm leading-relaxed text-muted">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
