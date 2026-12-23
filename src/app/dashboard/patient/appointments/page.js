import PatientAppointmentsClient from "./PatientAppointmentsClient";

// The dashboard shell loads the signed-in user in the browser before it
// renders children, so this page is intentionally client-rendered.
// Opt this segment out of instant-navigation validation; prerendering
// and streaming still work normally.
export const instant = false;

export default function PatientAppointmentsPage() {
  return <PatientAppointmentsClient />;
}
