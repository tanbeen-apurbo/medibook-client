import { Suspense } from "react";
import { ReceiptClient } from "./ReceiptClient";

export const metadata = {
  title: "Payment receipt",
  description: "View and print the receipt for a MediBook appointment payment.",
};

// The receipt UI is a Client Component that reads the payment id from the URL
// (`useParams`). Wrapping it in <Suspense> lets Next.js 16 prerender the rest
// of the page while the URL data is only available at request time.
export default function ReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <div className="skeleton h-10 w-48" />
        </div>
      }
    >
      <ReceiptClient />
    </Suspense>
  );
}
