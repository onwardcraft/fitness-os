import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignUpSchema, type SignUpInput } from "@fitness-os/shared";
import { Screen, HeaderPage, Heading, Subtext, TextField, BigButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { color } from "@/lib/theme";

export default function SignUp() {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: SignUpInput) => {
    setServerError(null);
    const { error } = await authClient.signUp.email(values);
    if (error) {
      setServerError(error.message ?? "Couldn't create your account — try again.");
      return;
    }
    router.replace("/(onboarding)/goal");
  };

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" onPress={handleSubmit(onSubmit)} loading={isSubmitting} />}
    >
      <HeaderPage title="Create account" onBack={() => router.back()} />
      <Heading style={{ marginTop: 8 }}>Let's get you set up</Heading>
      <Subtext>Takes about 2 minutes.</Subtext>

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField label="Name" value={field.value} onChangeText={field.onChange} error={errors.name?.message} />
        )}
      />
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
    </Screen>
  );
}
