import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const NAME_KEY = "@pale_first_name";

/** Keeps an optional first name, trimmed and short, so the page can speak to someone by name. */
export function cleanFirstName(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 30);
}

/** An optional first name, kept on the phone like the birthday. */
export function useFirstName() {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(NAME_KEY)
      .then((val) => setName(val ? cleanFirstName(val) || null : null))
      .catch(() => undefined);
  }, []);

  const saveName = async (text: string) => {
    const clean = cleanFirstName(text);
    if (clean) await AsyncStorage.setItem(NAME_KEY, clean);
    else await AsyncStorage.removeItem(NAME_KEY);
    setName(clean || null);
  };

  return { name, saveName };
}
