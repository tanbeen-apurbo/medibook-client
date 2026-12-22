// Small display helpers shared by every page.
// Keeping them here means dates, money and labels look identical everywhere.

export function formatCurrency(amount, currency = "usd") {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `$${value}`;
  }
}

// "2026-05-14" -> "Thu, May 14, 2026"
export function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${String(dateString).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "2026-05-14" -> "May 14"
export function formatShortDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${String(dateString).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

// "14:30" -> "2:30 PM"
export function formatTime(time) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) return "—";
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function todayString() {
  return new Date().toISOString().slice(0, 10);
}

// "2026-05-14" -> "Thursday" (UTC, so it never shifts with the timezone)
export function getDayName(dateString) {
  if (!dateString) return "";
  const date = new Date(`${String(dateString).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}

// Returns `count` consecutive YYYY-MM-DD strings starting today (UTC).
export function getUpcomingDates(count = 14) {
  const dates = [];
  const start = new Date(`${todayString()}T00:00:00Z`);

  for (let index = 0; index < count; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    dates.push(date.toISOString().slice(0, 10));
  }

  return dates;
}

// Builds a friendly date label from a YYYY-MM-DD string.
export function formatRelativeDay(dateString) {
  if (!dateString) return "—";
  const today = todayString();
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowText = tomorrow.toISOString().slice(0, 10);

  if (dateString === today) return "Today";
  if (dateString === tomorrowText) return "Tomorrow";
  return formatShortDate(dateString);
}
