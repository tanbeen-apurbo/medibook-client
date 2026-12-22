import { Suspense } from "react";
import { Spinner } from "@/components/ui/Primitives";
import { CancelClient } from "./CancelClient";

export const metadata = {
  title: "Payment cancelled",
  description: "Your MediBook payment was cancelled. Your appointment is saved and can be paid later.",
};

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-bg">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      }
    >
      <CancelClient />
    </Suspense>
  );
}
