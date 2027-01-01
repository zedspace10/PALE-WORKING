import { useAssets } from "expo-asset";
import React, { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

import { universeStart } from "@/constants/universeStart";
import type { Note } from "@/constants/notes";

interface Props {
  /** Notes that have been sent. They are only handed to the view on this phone. */
  notes: Note[];
  /** The one to ride along with, if any. */
  follow: string | null;
  /** Notes whose arrival has already been watched. */
  seen: string[];
  /** Resting while another screen is in front of it, so it does not use the battery. */
  paused: boolean;
  top: number;
  bottom: number;
  onMessage: (message: string) => void;
  onFailed: () => void;
  /** The phone took its memory back while it was out of sight; it has to be opened again. */
  onLost: () => void;
}

/**
 * The website's 3D universe, packed into one file inside the app (built by `pnpm build:app` in the
 * Stellara repository). It opens nothing on the internet, and is not allowed to.
 */
export function UniverseView({
  notes,
  follow,
  seen,
  paused,
  top,
  bottom,
  onMessage,
  onFailed,
  onLost,
}: Props) {
  const [assets, error] = useAssets([
    require("@/assets/universe/universe.html"),
  ]);
  const view = useRef<WebView>(null);
  const uri = assets?.[0]?.localUri;

  useEffect(() => {
    if (error) onFailed();
  }, [error, onFailed]);

  useEffect(() => {
    view.current?.injectJavaScript(`window.NOURI_PAUSED=${paused};true;`);
  }, [paused]);

  if (!uri) return null;
  const setUp = `window.NOURI_PAUSED=${paused};window.NOURI_START=${universeStart(notes, follow, seen)};(function(){function go(){var s=document.documentElement&&document.documentElement.style;if(!s){setTimeout(go,10);return;}s.setProperty('--nouri-top','${top}px');s.setProperty('--nouri-bottom','${bottom}px');}go();})();true;`;
  return (
    <WebView
      ref={view}
      source={{ uri }}
      originWhitelist={["file://*"]}
      onShouldStartLoadWithRequest={({ url }) =>
        url.startsWith("file://") || url.startsWith("about:")
      }
      allowingReadAccessToURL={uri}
      allowFileAccess
      injectedJavaScriptBeforeContentLoaded={setUp}
      injectedJavaScript={setUp}
      onMessage={(e) => onMessage(e.nativeEvent.data)}
      onError={onFailed}
      onContentProcessDidTerminate={onLost}
      onRenderProcessGone={onFailed}
      contentInsetAdjustmentBehavior="never"
      automaticallyAdjustContentInsets={false}
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
      incognito
      style={styles.view}
    />
  );
}

const styles = StyleSheet.create({
  view: { ...StyleSheet.absoluteFillObject, backgroundColor: "#05070C" },
});
