export const DEVICE_TYPES = [
  "Desktop PC",
  "Laptop",
  "Phone",
  "Tablet",
  "Game console",
  "Custom PC build",
  "Other device",
] as const;

export const SERVICE_TYPES = [
  "Diagnosis or repair",
  "Upgrade or tune-up",
  "Screen or battery",
  "Data transfer or setup",
  "Custom PC build",
  "Custom appearance or lighting",
  "Not sure yet",
] as const;

export const CONTACT_METHODS = ["Email", "Text", "Phone call"] as const;
export const URGENCY_OPTIONS = [
  "As soon as possible",
  "Within a few days",
  "Within two weeks",
  "Just researching",
] as const;
export const BUDGET_OPTIONS = [
  "Under $100",
  "$100–$249",
  "$250–$499",
  "$500–$999",
  "$1,000+",
  "Not sure",
] as const;
export const BACKUP_OPTIONS = [
  "Backed up",
  "Not backed up",
  "I need help backing it up",
  "No important data on it",
  "Not sure",
] as const;

export const INTAKE_STATUSES = [
  "new",
  "contacted",
  "quoted",
  "scheduled",
  "completed",
] as const;

export type IntakeStatus = (typeof INTAKE_STATUSES)[number];

export type IntakeSubmission = {
  customerName: string;
  email: string;
  phone: string;
  preferredContact: (typeof CONTACT_METHODS)[number];
  deviceType: (typeof DEVICE_TYPES)[number];
  brand: string;
  model: string;
  serviceType: (typeof SERVICE_TYPES)[number];
  urgency: (typeof URGENCY_OPTIONS)[number];
  budget: (typeof BUDGET_OPTIONS)[number];
  backupStatus: (typeof BACKUP_OPTIONS)[number];
  description: string;
  turnstileToken: string;
  company: string;
  privacyAccepted: boolean;
};

export const STATUS_LABELS: Record<IntakeStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  scheduled: "Scheduled",
  completed: "Completed",
};
