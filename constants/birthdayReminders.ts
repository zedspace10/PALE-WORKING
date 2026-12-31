/**
 * One quiet reminder on the day of each planet birthday, if someone asks for it. Set on the phone
 * itself: no server, nothing sent.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { ensurePermission } from "@/constants/notifications";
import {
  birthdayWords,
  comingBirthdays,
  dateOfDay,
} from "@/constants/planetBirthdays";

export const BIRTHDAY_REMINDERS_KEY = "@pale_birthday_reminders";
export const BIRTHDAY_ID_PREFIX = "pale-birthday-";
/** An iPhone holds 64: Observatory 30, notes 30, This week 1, and these 3. */
export const BIRTHDAY_BUDGET = 3;
const HOUR = 10;

export interface PlannedBirthday {
  identifier: string;
  at: Date;
  title: string;
  body: string;
}

export function planBirthdayReminders(
  birthday: Date,
  now: Date,
): PlannedBirthday[] {
  return comingBirthdays(birthday, now, BIRTHDAY_BUDGET + 2)
    .map((b) => {
      const at = dateOfDay(b.day);
      at.setHours(HOUR, 0, 0, 0);
      const words = birthdayWords(b, at);
      const ymd = `${at.getFullYear()}${String(at.getMonth() + 1).padStart(2, "0")}${String(at.getDate()).padStart(2, "0")}`;
      return {
        identifier: `${BIRTHDAY_ID_PREFIX}${b.id}-${b.age}-${ymd}`,
        at,
        title: words.title,
        body: words.line,
      };
    })
    .filter((p) => p.at.getTime() > now.getTime() + 30_000)
    .slice(0, BIRTHDAY_BUDGET);
}

export async function areBirthdayRemindersOn(): Promise<boolean> {
  return (
    (await AsyncStorage.getItem(BIRTHDAY_REMINDERS_KEY).catch(() => null)) ===
    "true"
  );
}

let queue: Promise<unknown> = Promise.resolve();
/** Brings the phone's birthday reminders in line with the saved birthday. One run at a time. */
export function refreshBirthdayReminders(now = new Date()): Promise<number> {
  const run = queue.then(
    () => rebuild(now),
    () => rebuild(now),
  );
  queue = run.catch(() => undefined);
  return run;
}

async function savedBirthday(): Promise<Date | null> {
  const raw = await AsyncStorage.getItem("@pale_birthday").catch(() => null);
  const date = raw ? new Date(raw) : null;
  return date && !isNaN(date.getTime()) ? date : null;
}

async function rebuild(now: Date): Promise<number> {
  const birthday = await savedBirthday();
  const on =
    (await areBirthdayRemindersOn()) &&
    (await Notifications.getPermissionsAsync()).granted;
  const plan = on && birthday ? planBirthdayReminders(birthday, now) : [];
  const wanted = new Set(plan.map((p) => p.identifier));
  const pending = (
    await Notifications.getAllScheduledNotificationsAsync().catch(() => [])
  )
    .map((r) => r.identifier)
    .filter((id) => id.startsWith(BIRTHDAY_ID_PREFIX));
  await Promise.all(
    pending
      .filter((id) => !wanted.has(id))
      .map((id) =>
        Notifications.cancelScheduledNotificationAsync(id).catch(
          () => undefined,
        ),
      ),
  );
  if (plan.length && Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("birthdays", {
      name: "Your birthdays",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  for (const p of plan) {
    if (pending.includes(p.identifier)) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: p.identifier,
      content: { title: p.title, body: p.body, data: { url: "/you" } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: p.at,
        ...(Platform.OS === "android" ? { channelId: "birthdays" } : {}),
      },
    });
  }
  return plan.length;
}

/** Turns them on or off. False when the phone does not allow Nouri to notify. */
export async function setBirthdayReminders(on: boolean): Promise<boolean> {
  const allowed = on ? await ensurePermission() : false;
  await AsyncStorage.setItem(
    BIRTHDAY_REMINDERS_KEY,
    allowed ? "true" : "false",
  );
  await refreshBirthdayReminders();
  return allowed;
}
