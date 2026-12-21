export type UserRole =
  | "business"
  | "creator"
  | "freelancer"
  | "admin";

export type VerificationStatus =
  | "not_started"
  | "pending"
  | "in_progress"
  | "verified"
  | "failed"
  | "manual_review_required";

export type GstinStatus =
  | "not_submitted"
  | "format_invalid"
  | "pending_verification"
  | "verified"
  | "verification_failed"
  | "manual_review_required";

export type DeliverableStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "revision_requested"
  | "approved"
  | "published"
  | "completed";
