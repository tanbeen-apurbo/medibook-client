import { Suspense } from "react";
import { AdminDoctorsClient } from "./AdminDoctorsClient";

// The dashboard shell loads the signed-in user in the browser before it
// renders children, so this segment is intentionally client-rendered.
// Opt it out of instant-navigation validation; prerendering and streaming
// still work normally.
export const instant = false;

export const metadata = {
  title: "Manage doctors",
  description: "Review, verify and manage doctor profiles on MediBook.",
};

function DoctorsFallback() {
  return (
    <div>
      <div className="skeleton h-4 w-32" />
      <div className="mt-3 skeleton h-10 w-64" />
      <div className="mt-2 skeleton h-4 w-96 max-w-full" />
      <div className="mt-7 skeleton h-32 w-full rounded-3xl" />
      <div className="mt-5 space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-56 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  );
}

export default function AdminDoctorsPage() {
  return (
    <Suspense fallback={<DoctorsFallback />}>
      <AdminDoctorsClient />
    </Suspense>
  );
}
