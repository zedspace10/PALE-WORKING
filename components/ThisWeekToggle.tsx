import React from "react";

import { NotifyToggle } from "@/components/NotifyToggle";
import {
  isThisWeekNotifyOn,
  setThisWeekNotify,
} from "@/constants/thisWeekNotification";

/** On the Reminders page: a note when a new weekly picture arrives. */
export function ThisWeekToggle() {
  return (
    <NotifyToggle
      title="Picture of the week"
      subtitle="When a new one arrives"
      isOn={isThisWeekNotifyOn}
      setOn={setThisWeekNotify}
      onNote="Your phone decides when NOURI can check, so the note can arrive a day or so after the picture."
    />
  );
}
