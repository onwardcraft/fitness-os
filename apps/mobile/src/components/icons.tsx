import Svg, { Path } from "react-native-svg";

// A small hand-rolled icon set mirroring design-explorations/bold-v3-all-screens.html's
// own SVG path data — exact visual fidelity without a new icon-pack dependency.
const PATHS: Record<string, string> = {
  home: "M4 11l8-7 8 7M6 10v9h4v-5h4v5h4v-9",
  dumbbell: "M6 9v6M4 10v4M18 9v6M20 10v4M8 12h8",
  fork: "M6 3v8a2 2 0 0 0 2 2v8M6 3v5M9 3v5M18 3c-1.5 0-3 2-3 5s1 4 3 4v9",
  chart: "M5 19V11M10 19V5M15 19v-6M20 19V9",
  chevron: "M9 6l6 6-6 6",
  x: "M6 6l12 12M18 6L6 18",
  check: "M4 10l4 4 8-9",
  plus: "M12 5v14M5 12h14",
  clock: "M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2",
  search: "M11 11m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0M21 21l-4-4",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  trophy: "M7 4h10v4a5 5 0 0 1-10 0zM4 5h3M17 5h3M9 20h6M12 13v3",
  swap: "M7 4L3 8l4 4M3 8h13M17 20l4-4-4-4M21 16H8",
  bed: "M3 18v-6h18v6M3 13V8a2 2 0 0 1 2-2h6v6M21 13v-2",
  scale: "M4 7h16M12 7V5M7 7l-2.5 6a3 3 0 0 0 5 0L7 7zm10 0l-2.5 6a3 3 0 0 0 5 0L17 7zM9 20h6",
  ruler: "M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4",
  camera: "M4 8h3l2-2h6l2 2h3v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  flame: "M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-1-2-1-3 2 1 3 3 3 5a6 6 0 0 1-12 0c0-5 5-7 7-11z",
  run: "M14 5a1.5 1.5 0 1 0 0-.01M7 21l3-6 3 2 1-5 4 3M9 9l5-1 3 3",
  edit: "M4 20h4L18 10l-4-4L4 16zM14 6l4 4",
  users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M19 20a6 6 0 0 0-3-5",
  target: "M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 12m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 12h.01",
  share: "M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  alert:
    "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  gear:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
};

export function Icon({
  name,
  size = 20,
  color = "currentColor",
  strokeWidth = 2,
}: {
  name: keyof typeof PATHS;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={PATHS[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
