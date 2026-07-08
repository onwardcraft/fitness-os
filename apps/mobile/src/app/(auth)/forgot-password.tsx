import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { Screen, HeaderPage, Heading, Subtext, TextField, BigButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { color } from "@/lib/theme";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    setSubmitting(true);
    await authClient.requestPasswordReset({ email });
    setSubmitting(false);
    setSent(true);
  };

  return (
    <Screen
      scroll
      footer={<BigButton label="Send reset link" onPress={onSubmit} loading={submitting} disabled={!email} />}
    >
      <HeaderPage title="Reset password" onBack={() => router.back()} />
      <Heading style={{ marginTop: 8 }}>Forgot it? No stress.</Heading>
      <Subtext>We'll email you a reset link.</Subtext>
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {sent ? (
        <Text style={{ color: color.teal, marginBottom: 8, fontSize: 12.5 }}>
          If an account exists for that email, a reset link is on its way.
        </Text>
      ) : null}
    </Screen>
  );
}
