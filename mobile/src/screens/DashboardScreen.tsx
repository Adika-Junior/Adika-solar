import { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { formatPercent, formatWatts, type DashboardMetrics } from "@adika-solar/shared";
import { api } from "../api/client";
import { shared } from "../theme";

export function DashboardScreen() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.metrics
      .getDashboard()
      .then((res) => setMetrics(res.data ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={shared.screen}>
        <ActivityIndicator />
      </View>
    );
  }

  const tiles: [string, string][] = [
    ["Current output", formatWatts(metrics?.current_output)],
    ["Peak output", formatWatts(metrics?.peak_output)],
    ["System efficiency", formatPercent(metrics?.system_efficiency)],
    ["Temperature", `${metrics?.temperature ?? "—"}°C`],
  ];

  return (
    <ScrollView contentContainerStyle={shared.screen}>
      <Text style={shared.title}>Dashboard</Text>
      {tiles.map(([label, value]) => (
        <View key={label} style={shared.card}>
          <Text style={shared.label}>{label}</Text>
          <Text style={{ fontSize: 22, fontWeight: "700" }}>{value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
