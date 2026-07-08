import { useState } from "react";
import { Text } from "react-native";
import { router, Link } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginSchema, type LoginInput } from "@fitness-os/shared";
import { Screen, HeaderPage, Heading, Subtext, TextField, BigButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { color, font } from "@/lib/theme";

export default function LogIn() {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    const { error } = await authClient.signIn.email(values);
    if (error) {
      setServerError(error.message ?? "Couldn't log in — check your email and password.");
      return;
    }
    router.replace("/");
  };

  return (
    <Screen
      scroll
      footer={<BigButton label="Log in →" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />}
    >
      <HeaderPage title="Log in" onBack={() => router.back()} />
      <Heading style={{ marginTop: 8 }}>Welcome back</Heading>
      <Subtext>Pick up your streak where you left off.</Subtext>

      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextField
            label="Email"
            value={field.value}
            onChangeText={field.onChange}
            autoCapitalize="none"
            keyboardType="email-address"
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <TextField
            label="Password"
            value={field.value}
            onChangeText={field.onChange}
            secureTextEntry
            error={errors.password?.message}
          />
        )}
      />
      {serverError ? <Text style={{ color: color.rose, marginBottom: 8 }}>{serverError}</Text> : null}

      <Link href="/(auth)/forgot-password" style={{ alignSelf: "flex-end", marginBottom: 16 }}>
        <Text style={{ fontFamily: font.bodySemibold, fontSize: 12, color: color.accent }}>Forgot password?</Text>
      </Link>
    </Screen>
  );
}
