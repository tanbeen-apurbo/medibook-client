import { Spinner } from "@/components/ui/Primitives";

// The dashboard shell automatically sends /dashboard to the right
// workspace for the signed-in role (patient, doctor or admin).
export default function DashboardIndexPage() {
  return (
    <div className="grid place-items-center py-24">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="h-7 w-7 text-brand" />
        <p className="text-sm text-muted">Opening your workspace…</p>
      </div>
    </div>
  );
}
