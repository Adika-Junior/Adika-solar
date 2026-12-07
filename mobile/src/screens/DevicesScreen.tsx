import { useCallback, useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import type { Device } from "@adika-solar/shared";
import { api } from "../api/client";
import { shared } from "../theme";

export function DevicesScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api.devices
      .list()
      .then((res) => setDevices(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    setError(null);
    try {
      await api.devices.add({ name, location: location || undefined });
      setName("");
      setLocation("");
      load();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not add device";
      setError(message);
    }
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Devices</Text>

      <TextInput
        style={shared.input}
        placeholder="Device name"
        value={name}
        onChangeText={setName}
      />
      <View style={{ height: 8 }} />
      <TextInput
        style={shared.input}
        placeholder="Location (optional)"
        value={location}
        onChangeText={setLocation}
      />
      <Pressable style={shared.button} onPress={handleAdd}>
        <Text style={shared.buttonText}>Add device</Text>
      </Pressable>
      {error && <Text style={shared.error}>{error}</Text>}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : (
        <FlatList
          style={{ marginTop: 16 }}
          data={devices}
          keyExtractor={(d) => d._id}
          ListEmptyComponent={<Text style={shared.note}>No devices yet.</Text>}
          renderItem={({ item }) => (
            <View style={shared.card}>
              <Text style={{ fontWeight: "600" }}>{item.name}</Text>
              <Text style={shared.note}>{item.location || "No location set"}</Text>
              <Text style={shared.note}>Status: {item.status}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
