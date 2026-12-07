import { useState } from "react";
import { Text, TextInput, Pressable, ActivityIndicator, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { shared } from "../theme";
import type { AuthStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "Signup">;

export function SignupScreen({ navigation }: Props) {
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signup(form);
    } catch (err: unknown) {
      const response = (err as { response?: { data?: { message?: string; errors?: { msg: string }[] } } })
        ?.response?.data;
      setError(response?.message || response?.errors?.[0]?.msg || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={shared.screen}>
      <Text style={shared.title}>Create your account</Text>
      {error && <Text style={shared.error}>{error}</Text>}

      <Text style={shared.label}>Name</Text>
      <TextInput style={shared.input} value={form.name} onChangeText={update("name")} />

      <Text style={shared.label}>Email</Text>
      <TextInput
        style={shared.input}
        value={form.email}
        onChangeText={update("email")}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={shared.label}>Phone</Text>
      <TextInput style={shared.input} value={form.phone} onChangeText={update("phone")} keyboardType="phone-pad" />

      <Text style={shared.label}>Password</Text>
      <TextInput
        style={shared.input}
        value={form.password}
        onChangeText={update("password")}
        secureTextEntry
      />
      <Text style={shared.note}>At least 8 characters, with a letter and a number.</Text>

      <Pressable style={shared.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={shared.buttonText}>Sign up</Text>
        )}
      </Pressable>

      <Text style={shared.link} onPress={() => navigation.navigate("Login")}>
        Already have an account? Log in
      </Text>
    </ScrollView>
  );
}
