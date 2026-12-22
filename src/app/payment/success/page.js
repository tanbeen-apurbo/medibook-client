import { Suspense } from "react";
import { Spinner } from "@/components/ui/Primitives";
import { SuccessClient } from "./SuccessClient";

export const metadata = {
  title: "Payment confirmation",
  description: "We are confirming your MediBook payment with Stripe.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      }
    >
      <SuccessClient />
    </Suspense>
  );
}
