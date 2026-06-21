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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (user) return <Redirect href="/today" />;

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (mode === "signup" && !name.trim()) e.name = "Please enter your name";
    if (!email.trim()) e.email = "Please enter your email";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = "Enter a valid email address";
    if (!password) e.password = "Please enter a password";
    else if (mode === "signup" && password.length < 8) e.password = "Password must be at least 8 characters";
    if (mode === "signup" && confirm !== password) e.confirmPassword = "Passwords do not match";
    return e;
  }

  async function submit() {
    setError(null);
    const clientErrors = validate();
    if (Object.keys(clientErrors).length) {
      setFieldErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setBusy(true);
    try {
      if (mode === "signup") await signup(name.trim(), email.trim(), password, confirm);
      else await login(email.trim(), password);
      router.replace("/today");
    } catch (e) {
      if (e instanceof ApiError && e.fields) {
        setFieldErrors(friendlyFields(e.fields));
        setError(null);
      } else {
        setError(e instanceof ApiError ? e.message : "Something went wrong. Is the API running?");
      }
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
            <Pressable
              onPress={() => { setMode("login"); setFieldErrors({}); setError(null); }}
              style={[styles.tab, mode === "login" && styles.tabOn]}
            >
              <Text style={[styles.tabText, mode === "login" && styles.tabTextOn]}>Log in</Text>
            </Pressable>
            <Pressable
              onPress={() => { setMode("signup"); setFieldErrors({}); setError(null); }}
              style={[styles.tab, mode === "signup" && styles.tabOn]}
            >
              <Text style={[styles.tabText, mode === "signup" && styles.tabTextOn]}>Sign up</Text>
            </Pressable>
          </View>

          {mode === "signup" && (
            <Field label="Name" value={name} onChange={setName} placeholder="Ritik" error={fieldErrors.name} />
          )}
          <Field label="Email" value={email} onChange={setEmail} placeholder="you@email.com" keyboardType="email-address" error={fieldErrors.email} />
          <Field label="Password" value={password} onChange={setPassword} placeholder="••••••••" secure error={fieldErrors.password} />
          {mode === "signup" && (
            <Field label="Confirm password" value={confirm} onChange={setConfirm} placeholder="••••••••" secure error={fieldErrors.confirmPassword} />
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
  error,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
  secure?: boolean;
  keyboardType?: any;
  error?: string;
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
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

// Translate raw server/zod messages into friendly per-field text.
function friendlyFields(fields: Record<string, string>): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (k === "name") map.name = "Please enter your name";
    else if (k === "email") map.email = /email/i.test(v) ? "Enter a valid email address" : v;
    else if (k === "password") map.password = "Password must be at least 8 characters";
    else if (k === "confirmPassword") map.confirmPassword = "Passwords do not match";
    else map[k] = v;
  }
  return map;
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
  inputError: { borderColor: c.red },
  fieldError: { color: c.red, fontSize: 12, marginTop: sp.xs },
  error: { color: c.red, marginTop: sp.sm },
});
