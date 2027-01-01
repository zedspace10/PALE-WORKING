import { StyleSheet } from "react-native";

const fontFamily = "Marcellus_400Regular";

/** What every screen of the diary shares, so a page looks the same wherever it is open. */
export const diary = StyleSheet.create({
  fill: { flex: 1 },
  column: {
    alignSelf: "center",
    maxWidth: 620,
    paddingHorizontal: 24,
    width: "100%",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    marginBottom: 14,
  },
  icon: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
  },
  turns: { flexDirection: "row", gap: 24 },
  weekday: { fontSize: 16, lineHeight: 23, fontFamily },
  date: {
    fontSize: 36,
    lineHeight: 44,
    fontFamily,
    fontVariant: ["lining-nums"],
  },
  title: { fontSize: 28, lineHeight: 35, fontFamily },
  words: { fontSize: 21, lineHeight: 32, fontFamily },
  body: { fontSize: 17, lineHeight: 26, fontFamily },
  small: { fontSize: 15, lineHeight: 22, fontFamily },
  link: { fontSize: 17, lineHeight: 24, fontFamily },
  tap: { minHeight: 44, justifyContent: "center" },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 24,
    rowGap: 2,
  },
});
