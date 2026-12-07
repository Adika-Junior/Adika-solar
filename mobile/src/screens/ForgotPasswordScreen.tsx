import { useState } from "react";
import { View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api } from "../api/client";
import { shared } from "../theme";
import type { AuthStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.auth.forgotPassword(email);
    } finally {
      setSubmitting(false);
      setSent(true);
    }
  };

  return (
    <View style={shared.screen}>
      <Text style={shared.title}>Reset your password</Text>
      {sent ? (
        <Text style={shared.note}>
          If that email is registered, a reset link has been sent to it. Resetting from the app
          currently requires the emailed web link.
        </Text>
      ) : (
        <>
          <Text style={shared.label}>Email</Text>
          <TextInput
            style={shared.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Pressable style={shared.button} onPress={handleSubmit} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={shared.buttonText}>Send reset link</Text>
            )}
          </Pressable>
        </>
      )}
      <Text style={shared.link} onPress={() => navigation.navigate("Login")}>
        Back to login
      </Text>
    </View>
  );
}
