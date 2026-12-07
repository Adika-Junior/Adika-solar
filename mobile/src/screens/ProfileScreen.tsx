import { useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { shared } from "../theme";

export function ProfileScreen() {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setMessage(null);
    setSubmitting(true);
    try {
      await api.users.updateMe({
        name,
        phone,
        password: password || undefined,
        currentPassword: password ? currentPassword : undefined,
      });
      await refreshUser();
      setPassword("");
      setCurrentPassword("");
      setMessage("Profile updated");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Update failed";
      setMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Your profile</Text>
      {message && <Text style={shared.note}>{message}</Text>}

      <Text style={shared.label}>Email</Text>
      <TextInput style={shared.input} value={user?.email ?? ""} editable={false} />

      <Text style={shared.label}>Name</Text>
      <TextInput style={shared.input} value={name} onChangeText={setName} />

      <Text style={shared.label}>Phone</Text>
      <TextInput style={shared.input} value={phone} onChangeText={setPhone} />

      <Text style={shared.label}>Current password (required to change password)</Text>
      <TextInput
        style={shared.input}
        value={currentPassword}
        onChangeText={setCurrentPassword}
        secureTextEntry
      />

      <Text style={shared.label}>New password (leave blank to keep current)</Text>
      <TextInput style={shared.input} value={password} onChangeText={setPassword} secureTextEntry />

      <Pressable style={shared.button} onPress={handleSave} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={shared.buttonText}>Save changes</Text>
        )}
      </Pressable>

      <Pressable style={[shared.secondaryButton, { marginTop: 24 }]} onPress={logout}>
        <Text>Log out</Text>
      </Pressable>
    </View>
  );
}
