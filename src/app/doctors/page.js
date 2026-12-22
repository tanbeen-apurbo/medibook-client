import { Suspense } from "react";
import { DoctorsClient } from "./DoctorsClient";

export const metadata = {
  title: "Find a doctor",
  description:
    "Browse verified specialists on MediBook. Filter by specialty, day, fee and experience, then book an appointment that fits your schedule.",
};

function DirectoryFallback() {
  return (
    <div className="container-page py-16">
      <div className="skeleton h-10 w-72" />
      <div className="mt-4 skeleton h-4 w-96 max-w-full" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeleton h-80 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<DirectoryFallback />}>
      <DoctorsClient />
    </Suspense>
  );
}
