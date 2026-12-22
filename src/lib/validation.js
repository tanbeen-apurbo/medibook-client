// Shared constants: option lists, status colors and tiny validation helpers.
// Client-side validation gives instant feedback. The server validates again
// because a browser can always be bypassed.

export const SPECIALIZATIONS = [
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Pediatrician",
  "Orthopedic Surgeon",
  "Neurologist",
  "Gynecologist",
  "Psychiatrist",
  "ENT Specialist",
  "Ophthalmologist",
  "Dentist",
  "Endocrinologist",
];

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const DEFAULT_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
];

export const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS = {
  pending: "Payment pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const VERIFICATION_LABELS = {
  verified: "Verified",
  pending: "Pending review",
  rejected: "Not approved",
  suspended: "Suspended",
};

export const APPOINTMENT_STATUSES = [
  "pending",
  "approved",
  "declined",
  "completed",
  "cancelled",
];

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export const ROLES = ["patient", "doctor", "admin"];

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function validateLoginForm(values) {
  const errors = {};
  if (!isValidEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

export function validateRegisterForm(values) {
  const errors = {};
  if (!values.name || values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }
  if (!isValidEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!values.password || values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

export function validateDoctorProfile(values) {
  const errors = {};
  if (!values.specialization) errors.specialization = "Choose a specialization.";
  if (!values.hospital || values.hospital.trim().length < 2) {
    errors.hospital = "Hospital or clinic is required.";
  }
  const experience = Number(values.experienceYears);
  if (!Number.isFinite(experience) || experience < 0 || experience > 60) {
    errors.experienceYears = "Enter experience between 0 and 60 years.";
  }
  const fee = Number(values.consultationFee);
  if (!Number.isFinite(fee) || fee < 1 || fee > 10000) {
    errors.consultationFee = "Enter a fee between 1 and 10,000.";
  }
  if (!values.bio || values.bio.trim().length < 20) {
    errors.bio = "Write at least 20 characters so patients know you better.";
  }
  return errors;
}

export function validateBooking(values) {
  const errors = {};
  if (!values.date) errors.date = "Please choose an appointment date.";
  if (!values.time) errors.time = "Please choose a time slot.";
  if (!values.reason || values.reason.trim().length < 10) {
    errors.reason = "Please describe your reason in at least 10 characters.";
  }
  return errors;
}

export function validateReview(values) {
  const errors = {};
  const rating = Number(values.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Please select a rating from 1 to 5 stars.";
  }
  if (!values.comment || values.comment.trim().length < 3) {
    errors.comment = "Please write a short comment.";
  }
  return errors;
}
