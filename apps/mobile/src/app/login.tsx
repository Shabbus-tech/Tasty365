import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { getMyProfile, sendEmailCode, verifyEmailCode } from '@tasty365/api';
import { brand, needsOnboarding } from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Field, NotConfigured, Notice } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { spacing, type } from '@/theme';

export default function LoginScreen() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!supabase) {
    return (
      <Screen hasHeader>
        <NotConfigured />
      </Screen>
    );
  }
  const client = supabase;

  async function sendCode() {
    setBusy(true);
    setError(null);
    // Default Supabase emails contain a link; it opens the app at /auth/callback.
    const r = await sendEmailCode(client, email, Linking.createURL('auth/callback'));
    setBusy(false);
    if (r.ok) setStep('code');
    else setError(r.error);
  }

  async function verify() {
    setBusy(true);
    setError(null);
    const r = await verifyEmailCode(client, email, code);
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    const profile = await getMyProfile(client).catch(() => null);
    setBusy(false);
    router.dismiss();
    if (needsOnboarding(profile)) router.push('/onboarding');
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen hasHeader>
        <View style={{ gap: spacing.sm }}>
          <Text style={type.display}>Sign in to {brand.name}</Text>
          <Text style={type.muted}>
            {step === 'email'
              ? 'We’ll email you a one-time code. No password needed — new here? This creates your account.'
              : `Check ${email.trim()}. Tap the sign-in link in the email on this phone, or type the code if the email shows one.`}
          </Text>
        </View>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {step === 'email' ? (
          <>
            <Field
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={sendCode}
            />
            <Button title="Email me a code" onPress={sendCode} busy={busy} />
          </>
        ) : (
          <>
            <Field
              label="One-time code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={10}
              onSubmitEditing={verify}
            />
            <Button title="Sign in" onPress={verify} busy={busy} />
            <Button
              title="Use a different email"
              variant="ghost"
              onPress={() => {
                setStep('email');
                setCode('');
                setError(null);
              }}
            />
          </>
        )}
        <Text style={type.small}>By continuing you agree to our Terms and Privacy Policy.</Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}
