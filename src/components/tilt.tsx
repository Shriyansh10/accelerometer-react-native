import { useAccelerometer } from "@/hooks/use-accelerometer";
import React from "react";
import { AccessibilityInfo, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BALL_SIZE = 40;

const MOVE = 120;
const SMOOTHING = 0.2;

const clamp = (value: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, value));
};

const Tilt = () => {
  const { available, x, y, z } = useAccelerometer();
  const insets = useSafeAreaInsets();
  const [boxSize, setBoxSize] = React.useState({ width: 0, height: 0 });
  const [reduceMotion, setReduceMotion] = React.useState(false);
  const [smoothed, setSmoothed] = React.useState({ x: 0, y: 0, z: 0 });

  React.useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });

    const subscription = AccessibilityInfo.addEventListener?.(
      "reduceMotionChanged",
      (enabled) => setReduceMotion(enabled),
    );

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  React.useEffect(() => {
    const alpha = reduceMotion ? 1 : SMOOTHING;
    setSmoothed((prev) => ({
      x: prev.x + (x - prev.x) * alpha,
      y: prev.y + (y - prev.y) * alpha,
      z: prev.z + (z - prev.z) * alpha,
    }));
  }, [reduceMotion, x, y, z]);

  const maxOffsetX = Math.max(0, (boxSize.width - BALL_SIZE) / 2);
  const maxOffsetY = Math.max(0, (boxSize.height - BALL_SIZE) / 2);
  const translateX = clamp(smoothed.x * MOVE, -maxOffsetX, maxOffsetX);
  const translateY = clamp(smoothed.y * MOVE, -maxOffsetY, maxOffsetY);
  const ballCenterStyle =
    boxSize.width > 0 && boxSize.height > 0
      ? {
          left: (boxSize.width - BALL_SIZE) / 2,
          top: (boxSize.height - BALL_SIZE) / 2,
        }
      : undefined;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.title}>Tilt the ball</Text>
      <Text style={styles.subtitle}>
        Tilt the phone. Watch x and y change. The ball follows x and y.
      </Text>

      <View style={styles.sensorBox}>
        <Text style={styles.sensorTitle}>Accelerometer</Text>
        <Text style={styles.sensorLine}>x: {smoothed.x.toFixed(2)} g</Text>
        <Text style={styles.sensorLine}>y: {smoothed.y.toFixed(2)} g</Text>
        <Text style={styles.sensorLine}>z: {smoothed.z.toFixed(2)} g</Text>
        <Text style={styles.sensorHint}>
          Values are in g where 1g = 9.81 m/s^2.
        </Text>
        {!available && (
          <Text style={styles.warning}>
            Accelerometer not available on this device.
          </Text>
        )}
      </View>

      <View
        style={styles.playBox}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          if (width !== boxSize.width || height !== boxSize.height) {
            setBoxSize({ width, height });
          }
        }}
        accessibilityLabel="Tilt play area"
        accessibilityRole="image"
      >
        <View style={styles.playGrid} />
        <View
          style={[
            styles.ball,
            ballCenterStyle,
            {
              opacity: available ? 1 : 0.45,
              transform: [{ translateX }, { translateY }],
            },
          ]}
          accessibilityLabel="Tilt ball"
          accessibilityRole="image"
        />
      </View>

      <Text style={styles.footer}>Tip: move slowly for smoother motion.</Text>
    </View>
  );
};

export default Tilt;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0b1220",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    color: "#f8fafc",
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
  },
  sensorBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
  },
  sensorTitle: {
    color: "#38bdf8",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  sensorLine: {
    color: "#e2e8f0",
    fontSize: 18,
    fontFamily: "monospace",
  },
  sensorHint: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 10,
    lineHeight: 18,
  },
  warning: {
    color: "#fbbf24",
    marginTop: 8,
    fontSize: 13,
  },
  playBox: {
    flex: 1,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#334155",
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  playGrid: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.15)",
    borderStyle: "dashed",
  },
  ball: {
    position: "absolute",
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: "#22d3ee",
    shadowColor: "#22d3ee",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  footer: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
    marginTop: 12,
  },
});
