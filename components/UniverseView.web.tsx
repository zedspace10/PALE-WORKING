import { useAssets } from "expo-asset";
import React, { useEffect, useRef } from "react";

import { universeStart } from "@/constants/universeStart";
import type { Note } from "@/constants/notes";

interface Props {
  /** Notes that have been sent. They are only handed to the view on this phone. */
  notes: Note[];
  /** The one to ride along with, if any. */
  follow: string | null;
  /** Notes whose arrival has already been watched. */
  seen: string[];
  paused: boolean;
  top: number;
  bottom: number;
  onMessage: (message: string) => void;
  onFailed: () => void;
  /** The phone took its memory back while it was out of sight; it has to be opened again. */
  onLost: () => void;
}

/** The same universe in a browser, which is how it is checked without a phone. */
export function UniverseView({
  notes,
  follow,
  seen,
  paused,
  top,
  bottom,
  onMessage,
}: Props) {
  const [assets] = useAssets([require("@/assets/universe/universe.html")]);
  const frame = useRef<HTMLIFrameElement>(null);
  const uri = assets?.[0]?.uri;

  useEffect(() => {
    const heard = (e: MessageEvent) => {
      if (typeof e.data === "string" && e.data.startsWith("nouri:"))
        onMessage(e.data.slice(6));
    };
    window.addEventListener("message", heard);
    return () => window.removeEventListener("message", heard);
  }, [onMessage]);

  useEffect(() => {
    const w = frame.current?.contentWindow as
      (Window & { NOURI_PAUSED?: boolean }) | null;
    if (w) w.NOURI_PAUSED = paused;
  }, [paused]);

  if (!uri) return null;
  return (
    <iframe
      ref={frame}
      src={uri}
      title="Universe"
      name={universeStart(notes, follow, seen)}
      onLoad={() => {
        const w = frame.current?.contentWindow as
          (Window & { NOURI_PAUSED?: boolean }) | null;
        if (w) w.NOURI_PAUSED = paused;
        const s = frame.current?.contentDocument?.documentElement.style;
        s?.setProperty("--nouri-top", `${top}px`);
        s?.setProperty("--nouri-bottom", `${bottom}px`);
      }}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        border: 0,
      }}
    />
  );
}
