import { useCallback, useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import type { Integration, Vendor } from "@adika-solar/shared";
import { api } from "../api/client";
import { shared } from "../theme";

const VENDOR_LABELS: Record<Vendor, string> = {
  solaredge: "SolarEdge",
  enphase: "Enphase",
  huawei_fusionsolar: "Huawei FusionSolar",
  growatt: "Growatt",
  sma: "SMA",
  fronius: "Fronius",
};

export function IntegrationsScreen() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [liveVendors, setLiveVendors] = useState<Vendor[]>([]);
  const [vendor, setVendor] = useState<Vendor>("solaredge");
  const [apiKey, setApiKey] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.integrations
      .list()
      .then((res) => {
        setIntegrations(res.data ?? []);
        setLiveVendors(res.liveVendors);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLink = async () => {
    setMessage(null);
    try {
      const res = await api.integrations.link({
        vendor,
        authType: "api_key",
        credentials: { apiKey },
      });
      setMessage(res.message ?? null);
      setApiKey("");
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not link integration";
      setMessage(msg);
    }
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Integrations</Text>

      <Text style={shared.label}>Vendor: {VENDOR_LABELS[vendor]}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {(Object.keys(VENDOR_LABELS) as Vendor[]).map((v) => (
          <Pressable
            key={v}
            style={[
              shared.secondaryButton,
              vendor === v && { borderColor: "#1f7a4c", borderWidth: 2 },
            ]}
            onPress={() => setVendor(v)}
          >
            <Text>{VENDOR_LABELS[v]}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput style={shared.input} placeholder="API key" value={apiKey} onChangeText={setApiKey} />
      <Pressable style={shared.button} onPress={handleLink}>
        <Text style={shared.buttonText}>Link</Text>
      </Pressable>
      {message && <Text style={shared.note}>{message}</Text>}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 16 }} />
      ) : (
        <FlatList
          style={{ marginTop: 16 }}
          data={integrations}
          keyExtractor={(i) => i._id}
          ListEmptyComponent={<Text style={shared.note}>No integrations linked yet.</Text>}
          renderItem={({ item }) => (
            <View style={shared.card}>
              <Text style={{ fontWeight: "600" }}>{VENDOR_LABELS[item.vendor]}</Text>
              <Text style={shared.note}>
                {item.status}
                {item.last_error ? ` — ${item.last_error}` : ""}
              </Text>
              {liveVendors.includes(item.vendor) && (
                <Pressable
                  style={[shared.secondaryButton, { marginTop: 10 }]}
                  onPress={() => api.integrations.syncNow(item._id).then(load)}
                >
                  <Text>Sync now</Text>
                </Pressable>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}
