import { BlurView } from "expo-blur";
import { Tabs, useFocusEffect, usePathname } from "expo-router";
import React, { useCallback, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UniverseBehindTabs } from "@/components/UniverseBehindTabs";
import { tabBarHeight } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

// Cosmic tab icons
function DotIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22">
      <Circle cx={11} cy={11} r={3} fill={color} />
      <Circle
        cx={11}
        cy={11}
        r={6}
        stroke={color}
        strokeWidth={0.8}
        fill="none"
        opacity={0.4}
      />
    </Svg>
  );
}

function ExpandCircleIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22">
      <Circle cx={11} cy={11} r={2.5} fill={color} />
      <Circle
        cx={11}
        cy={11}
        r={5.5}
        stroke={color}
        strokeWidth={1}
        fill="none"
        opacity={0.7}
      />
      <Circle
        cx={11}
        cy={11}
        r={9}
        stroke={color}
        strokeWidth={0.7}
        fill="none"
        opacity={0.35}
      />
    </Svg>
  );
}

function PersonStarsIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22">
      <Circle
        cx={11}
        cy={7}
        r={3}
        stroke={color}
        strokeWidth={1.2}
        fill="none"
      />
      <Path
        d="M4 19 C4 14.6 7.1 11 11 11 C14.9 11 18 14.6 18 19"
        stroke={color}
        strokeWidth={1.2}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={17} cy={4} r={1} fill={color} opacity={0.6} />
      <Circle cx={19} cy={7} r={0.8} fill={color} opacity={0.45} />
      <Circle cx={15} cy={2} r={0.7} fill={color} opacity={0.4} />
    </Svg>
  );
}

// A note leaving Earth for a star
function NoteIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22">
      <Circle cx={6} cy={16} r={3} fill={color} />
      <Path
        d="M9 13 L16.5 5.5"
        stroke={color}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeDasharray="1.5 2.2"
      />
      <Circle cx={18} cy={4} r={1.6} fill={color} />
      <Circle
        cx={18}
        cy={4}
        r={3.2}
        stroke={color}
        strokeWidth={0.7}
        fill="none"
        opacity={0.45}
      />
    </Svg>
  );
}

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === "ios";

  // Which tab is chosen, and whether anything has been opened on top of them all.
  const [chosen, setChosen] = useState(usePathname() === "/universe");
  const [inFront, setInFront] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setInFront(true);
      return () => setInFront(false);
    }, []),
  );

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenListeners={{
          state: (e) => {
            const { state } = e.data as {
              state: { index: number; routes: { name: string }[] };
            };
            setChosen(state.routes[state.index]?.name === "universe");
          },
        }}
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.mutedForeground + "88",
          headerShown: false,
          tabBarShowLabel: true,
          tabBarLabelStyle: {
            fontSize: 12,
            fontFamily: "Marcellus_400Regular",
            lineHeight: 15,
            marginTop: 0,
          },
          tabBarIconStyle: { marginTop: 0 },
          tabBarStyle: {
            position: "absolute",
            backgroundColor: isIOS ? "transparent" : colors.glass,
            borderTopWidth: 1,
            borderTopColor: colors.luminousBorder + "88",
            elevation: 0,
            height: tabBarHeight(insets.bottom),
            paddingBottom: tabBarHeight(insets.bottom) - 58,
            paddingTop: 0,
          },
          tabBarItemStyle: {
            borderRadius: 0,
            marginHorizontal: 0,
            marginVertical: 0,
          },
          tabBarBackground: () =>
            isIOS ? (
              <BlurView
                intensity={72}
                tint="dark"
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: colors.glass },
                ]}
              />
            ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => <DotIcon color={color} />,
          }}
        />
        <Tabs.Screen
          name="universe"
          options={{
            title: "Universe",
            tabBarIcon: ({ color }) => <ExpandCircleIcon color={color} />,
          }}
        />
        <Tabs.Screen
          name="you"
          options={{
            title: "You",
            tabBarIcon: ({ color }) => <PersonStarsIcon color={color} />,
          }}
        />
        <Tabs.Screen
          name="notes"
          options={{
            title: "Notes",
            tabBarIcon: ({ color }) => <NoteIcon color={color} />,
          }}
        />
      </Tabs>
      <UniverseBehindTabs chosen={chosen} inFront={inFront} />
    </View>
  );
}
