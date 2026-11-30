import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { completeEmailLink, getEnabledProviders, getOAuthUrl, parseAuthRedirect, readSupabaseConfig, sendEmailCode, verifyEmailCode } from '@tasty365/api';
import { brand } from '@tasty365/core';
import { afterSignIn } from '@/lib/after-sign-in';
import { Screen } from '@/components/screen';
import { Button, Field, NotConfigured, Notice } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { spacing, type } from '@/theme';

const config = readSupabaseConfig(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

export default function LoginScreen() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [google, setGoogle] = useState(false);

  // Show "Continue with Google" only once it is switched on in Supabase.
  useEffect(() => {
    if (!config) return;
    let live = true;
    getEnabledProviders(config).then((p) => live && setGoogle(p.google));
    return () => {
      live = false;
    };
  }, []);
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

  async function continueWithGoogle() {
    setBusy(true);
    setError(null);
    const redirectTo = Linking.createURL('auth/callback');
    const start = await getOAuthUrl(client, 'google', redirectTo);
    if (!start.ok || !start.url) {
      setBusy(false);
      return setError(start.ok ? 'Could not start Google sign-in.' : start.error);
    }
    const result = await WebBrowser.openAuthSessionAsync(start.url, redirectTo);
    if (result.type !== 'success') {
      setBusy(false);
      return; // closed or cancelled by the user
    }
    const parsed = parseAuthRedirect(result.url);
    const r = parsed.code ? await completeEmailLink(client, parsed.code) : { ok: false as const, error: parsed.error ?? 'Sign-in didn’t complete.' };
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    const { onboarding } = await afterSignIn(client, 'google');
    setBusy(false);
    router.dismiss();
    if (onboarding) router.push('/onboarding');
  }

  async function verify() {
    setBusy(true);
    setError(null);
    const r = await verifyEmailCode(client, email, code);
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    const { onboarding } = await afterSignIn(client, 'email');
    setBusy(false);
    router.dismiss();
    if (onboarding) router.push('/onboarding');
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen hasHeader>
        {step === 'email' && (
          <Image source={require('@/assets/images/logo.png')} style={{ width: 200, height: 138, alignSelf: 'center' }} resizeMode="contain" accessibilityLabel={`${brand.name} — ${brand.tagline}`} />
        )}
        <View style={{ gap: spacing.sm }}>
          <Text style={type.display}>{step === 'email' ? 'Sign in or create an account' : 'Check your email'}</Text>
          <Text style={type.muted}>
            {step === 'email'
              ? `New to ${brand.name}? Your account is created the first time you continue — no password needed.`
              : `We sent a sign-in link to ${email.trim()}. Open the email on this phone and tap “Sign in” — the app opens and signs you in. Can’t find it? Check spam or promotions.`}
          </Text>
        </View>
        {info ? <Notice>{info}</Notice> : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        {step === 'email' ? (
          <>
            {google && (
              <>
                <Button title="Continue with Google" variant="secondary" onPress={continueWithGoogle} busy={busy} />
                <Text style={[type.small, { textAlign: 'center' }]}>or</Text>
              </>
            )}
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
            <Button title="Continue with email" onPress={sendCode} busy={busy} />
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
