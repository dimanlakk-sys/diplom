-- Add a lightweight duplicate-protection marker for reminder email notifications.
ALTER TABLE "Reminder" ADD COLUMN "lastEmailSentAt" TIMESTAMP(3);

CREATE INDEX "Reminder_lastEmailSentAt_idx" ON "Reminder"("lastEmailSentAt");
