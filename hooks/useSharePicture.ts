import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import type { View } from "react-native";
import { captureRef } from "react-native-view-shot";

/**
 * Cards are laid out at this size and saved at three times it: 1080 by 1350, the shape Instagram
 * shows best.
 */
export const CARD_W = 360;
export const CARD_H = 450;

/**
 * Turns a card drawn off screen into a picture and opens the share sheet. Nothing leaves the phone
 * unless the person chooses where to send it.
 */
export function useSharePicture(dialogTitle: string) {
  const cardRef = useRef<View>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const share = async () => {
    if (busy || !cardRef.current) return;
    setBusy(true);
    setProblem(null);
    try {
      const uri = await captureRef(cardRef, {
        format: "png",
        width: CARD_W * 3,
        height: CARD_H * 3,
        result: "tmpfile",
      });
      if (!(await Sharing.isAvailableAsync())) {
        setProblem("Sharing is not available on this phone.");
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        UTI: "public.png",
        dialogTitle,
      });
    } catch {
      setProblem("That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return { cardRef, busy, problem, share };
}
