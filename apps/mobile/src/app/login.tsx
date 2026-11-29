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
  const [showCode, setShowCode] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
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
    else if (r.retryAfterSeconds !== undefined) {
      // A link was sent to this address moments ago: that one still works.
      setStep('code');
      setError(null);
      setInfo(`We sent a link to this address a moment ago — use the latest email. You can request another in ${r.retryAfterSeconds} seconds.`);
    } else setError(r.error);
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
          <Text style={type.display}>{step === 'email' ? `Sign in to ${brand.name}` : 'Check your email'}</Text>
          <Text style={type.muted}>
            {step === 'email'
              ? 'We’ll email you a sign-in link. No password needed — new here? This creates your account.'
              : `We sent a sign-in link to ${email.trim()}. Open the email on this phone and tap “Sign in” — the app opens and signs you in. Can’t find it? Check spam or promotions.`}
          </Text>
        </View>
        {info ? <Notice>{info}</Notice> : null}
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
            <Button title="Email me a sign-in link" onPress={sendCode} busy={busy} />
          </>
        ) : (
          <>
            <Button title={showCode ? 'Hide code entry' : 'Have a code instead?'} variant="ghost" onPress={() => setShowCode(!showCode)} />
            {showCode && (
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
              <Button title="Sign in with code" onPress={verify} busy={busy} />
              </>
            )}
            <Button
              title="Use a different email"
              variant="ghost"
              onPress={() => {
                setStep('email');
                setCode('');
                setError(null);
                setInfo(null);
              }}
            />
          </>
        )}
        <Text style={type.small}>By continuing you agree to our Terms and Privacy Policy.</Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}
