"use server";

import { requireUserId } from "@/lib/auth-helpers";
import {
  sendReminderEmailNotificationsForUser,
  type ReminderEmailNotificationResult,
} from "@/server/reminders/email-notifications";

export type ReminderEmailNotificationState = Partial<ReminderEmailNotificationResult>;

export async function sendReminderEmailNotifications(
  _prevState: ReminderEmailNotificationState,
  _formData: FormData,
): Promise<ReminderEmailNotificationState> {
  void _prevState;
  void _formData;

  const userId = await requireUserId();

  return sendReminderEmailNotificationsForUser(userId);
}
