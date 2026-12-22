import { Suspense } from "react";
import { BookingClient } from "./BookingClient";

export const metadata = {
  title: "Book an appointment",
  description:
    "Choose a date and time, describe your visit, and confirm your appointment on MediBook.",
};

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <div className="skeleton h-10 w-48" />
        </div>
      }
    >
      <BookingClient />
    </Suspense>
  );
}
