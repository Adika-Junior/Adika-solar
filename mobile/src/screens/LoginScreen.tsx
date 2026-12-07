import { useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { shared } from "../theme";
import type { AuthStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Login failed";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Log in</Text>
      {error && <Text style={shared.error}>{error}</Text>}

      <Text style={shared.label}>Email</Text>
      <TextInput
        style={shared.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={shared.label}>Password</Text>
      <TextInput
        style={shared.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable style={shared.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={shared.buttonText}>Log in</Text>
        )}
      </Pressable>

      <Text style={shared.link} onPress={() => navigation.navigate("ForgotPassword")}>
        Forgot password?
      </Text>
      <Text style={shared.link} onPress={() => navigation.navigate("Signup")}>
        Create an account
      </Text>
    </View>
  );
}
