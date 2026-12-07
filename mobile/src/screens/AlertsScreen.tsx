import { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import type { Alert as AlertItem } from "@adika-solar/shared";
import { api } from "../api/client";
import { shared } from "../theme";

export function AlertsScreen() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.alerts
      .listActive()
      .then(setAlerts)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleResolve = async (id: string) => {
    await api.alerts.resolve(id);
    load();
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Active alerts</Text>
      {loading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(a) => a._id}
          ListEmptyComponent={<Text style={shared.note}>No active alerts.</Text>}
          renderItem={({ item }) => (
            <View style={shared.card}>
              <Text style={{ fontWeight: "600" }}>{item.alert_type}</Text>
              <Text style={shared.note}>Severity: {item.severity}</Text>
              <Pressable
                style={[shared.secondaryButton, { marginTop: 10 }]}
                onPress={() => handleResolve(item._id)}
              >
                <Text>Resolve</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}
