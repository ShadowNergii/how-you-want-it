import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const intakeRequests = sqliteTable(
  "intake_requests",
  {
    id: text("id").primaryKey(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    status: text("status").notNull().default("new"),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    preferredContact: text("preferred_contact").notNull(),
    deviceType: text("device_type").notNull(),
    brand: text("brand").notNull(),
    model: text("model").notNull(),
    serviceType: text("service_type").notNull(),
    urgency: text("urgency").notNull(),
    budget: text("budget").notNull(),
    backupStatus: text("backup_status").notNull(),
    description: text("description").notNull(),
  },
  (table) => [
    index("idx_intake_requests_status_created_at").on(
      table.status,
      table.createdAt,
    ),
  ],
);

export type IntakeRequestRecord = typeof intakeRequests.$inferSelect;
