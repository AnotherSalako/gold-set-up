import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';

export function LockScreen() {
  const { user, biometricEnabled, unlock, unlockWithPin, logout } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (biometricEnabled) {
      unlock();
    }
  }, [biometricEnabled]);

  const onBiometric = async () => {
    setError(null);
    const result = await unlock();
    if (!result.ok) setError(result.error);
  };

  const onPinSubmit = async () => {
    setError(null);
    setBusy(true);
    const result = await unlockWithPin(pin);
    setBusy(false);
    if (!result.ok) setError(result.error);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.center}>
        <Avatar name={user?.name ?? '?'} size={72} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.sub}>Session locked for your security</Text>

        {biometricEnabled ? (
          <Button label="Unlock with Face ID / Fingerprint" onPress={onBiometric} />
        ) : null}

        <View style={styles.pinBlock}>
          <Text style={styles.fieldLabel}>Or enter your PIN</Text>
          <TextInput
            value={pin}
            onChangeText={setPin}
            placeholder="••••"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            secureTextEntry
            style={styles.input}
            maxLength={4}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={{ height: spacing.sm }} />
          <Button label="Unlock" variant="secondary" onPress={onPinSubmit} loading={busy} disabled={!pin} />
        </View>

        <Button label="Sign out" variant="ghost" onPress={logout} fullWidth={false} />
      </View>
      <View style={styles.footer}>
        <Ionicons name="lock-closed" size={12} color={colors.textMuted} />
        <Text style={styles.footerText}>App locked after being backgrounded for your protection.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, justifyContent: 'space-between', padding: spacing.xl, paddingTop: 96 },
  center: { alignItems: 'center', gap: spacing.md },
  name: { ...typography.title, color: colors.textPrimary, marginTop: spacing.sm },
  sub: { color: colors.textSecondary, fontSize: 13, marginBottom: spacing.lg },
  pinBlock: { width: '100%', marginTop: spacing.lg },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4, textAlign: 'center' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.textPrimary,
    fontSize: 15,
    textAlign: 'center',
  },
  error: { color: colors.danger, fontSize: 13, marginTop: spacing.sm, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  footerText: { color: colors.textMuted, fontSize: 11 },
});
