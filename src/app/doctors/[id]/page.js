import { Suspense } from "react";
import { DoctorDetailsClient } from "./DoctorDetailsClient";

export const metadata = {
  title: "Doctor profile",
  description:
    "Read a doctor's experience, consultation fee, weekly availability and patient reviews, then book a time that suits you.",
};

// Why is this a separate Server Component file?
// The profile UI is a Client Component because it loads data and reads the
// doctor id from the URL. In Next.js 16 with `cacheComponents: true`, a Client
// Component that reads URL params (`useParams`) must sit inside a <Suspense>
// boundary so the rest of the page can still be prerendered.
export default function DoctorDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <div className="skeleton h-10 w-48" />
        </div>
      }
    >
      <DoctorDetailsClient />
    </Suspense>
  );
}
