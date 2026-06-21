import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable } from "react-native";
import { router, Redirect } from "expo-router";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import { Card, H1, Muted, Button } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

export default function Login() {
  const { user, login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Redirect href="/today" />;

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") await signup(name, email, password, confirm);
      else await login(email, password);
      router.replace("/today");
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Something went wrong";
      const field = e instanceof ApiError && e.fields ? Object.values(e.fields)[0] : null;
      setError(field ? `${msg}: ${field}` : msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.inner}>
        <H1>💪 Fitness OS</H1>
        <Muted>Your personal fitness operating system.</Muted>
        <Card style={{ marginTop: sp.xl }}>
          <View style={styles.toggle}>
            <Pressable onPress={() => setMode("login")} style={[styles.tab, mode === "login" && styles.tabOn]}>
              <Text style={[styles.tabText, mode === "login" && styles.tabTextOn]}>Log in</Text>
            </Pressable>
            <Pressable onPress={() => setMode("signup")} style={[styles.tab, mode === "signup" && styles.tabOn]}>
              <Text style={[styles.tabText, mode === "signup" && styles.tabTextOn]}>Sign up</Text>
            </Pressable>
          </View>

          {mode === "signup" && (
            <Field label="Name" value={name} onChange={setName} placeholder="Ritik" />
          )}
          <Field label="Email" value={email} onChange={setEmail} placeholder="you@email.com" keyboardType="email-address" />
          <Field label="Password" value={password} onChange={setPassword} placeholder="••••••••" secure />
          {mode === "signup" && (
            <Field label="Confirm password" value={confirm} onChange={setConfirm} placeholder="••••••••" secure />
          )}

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={{ marginTop: sp.md }}>
            <Button title={busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"} onPress={submit} disabled={busy} />
          </View>
        </Card>
        <Muted style={{ textAlign: "center", marginTop: sp.md }}>
          {mode === "login" ? "New here? Tap Sign up." : "A starter program is created for you automatically."}
        </Muted>
      </View>
    </ScrollView>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  secure,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  secure?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={{ marginBottom: sp.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        secureTextEntry={secure}
        autoCapitalize="none"
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", padding: sp.lg },
  inner: { width: "100%", maxWidth: 420 },
  toggle: { flexDirection: "row", backgroundColor: c.card2, borderRadius: radius.md, padding: sp.xs, marginBottom: sp.lg },
  tab: { flex: 1, paddingVertical: sp.sm, alignItems: "center", borderRadius: radius.sm },
  tabOn: { backgroundColor: c.primary },
  tabText: { color: c.muted, fontWeight: "700" },
  tabTextOn: { color: "#fff" },
  label: { color: c.muted, marginBottom: sp.xs, fontSize: 13, fontWeight: "600" },
  input: {
    backgroundColor: c.bg,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.md,
    paddingHorizontal: sp.md,
    paddingVertical: sp.md,
    color: c.text,
    fontSize: 15,
  },
  error: { color: c.red, marginTop: sp.sm },
});
