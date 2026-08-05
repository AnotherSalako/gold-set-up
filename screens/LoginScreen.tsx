import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, roleLabels, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useUsers } from '@/lib/hooks/useUsers';
import { Button } from '@/components/ui/Button';
import { LiquidButton } from '@/components/ui/LiquidButton';
import { Badge } from '@/components/ui/Badge';
import type { User } from '@/lib/db/types';
import { Avatar } from '@/components/ui/Avatar';
import { DecorativeBackground } from '@/components/ui/DecorativeBackground';

export function LoginScreen() {
  const { login } = useAuth();
  const { data: users } = useUsers();
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    setError(null);
    setSubmitting(true);
    const result = await login(phone, pin);
    setSubmitting(false);
    if (!result.ok) setError(result.error);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <DecorativeBackground />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <View style={styles.mark}>
            <Ionicons name="diamond" size={26} color={colors.gold} />
          </View>
          <Text style={styles.brandTitle}>Adunni Gold Exchange</Text>
          <Text style={styles.brandSubtitle}>Secure trading operations</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.fieldLabel}>Phone number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="080xxxxxxxx"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            style={styles.input}
            autoCapitalize="none"
          />
          <Text style={styles.fieldLabel}>PIN</Text>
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
          <LiquidButton label="Sign in" variant="gold" onPress={onSubmit} loading={submitting} disabled={!phone || !pin} />
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>Demo accounts — tap to fill</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.demoList}>
          {users?.map((u: User) => (
            <View key={u.id} style={styles.demoRow} onTouchEnd={() => { setPhone(u.phone); setPin(u.pin); setError(null); }}>
              <Avatar name={u.name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={styles.demoName}>{u.name}</Text>
                <Text style={styles.demoPhone}>{u.phone}</Text>
              </View>
              <Badge label={roleLabels[u.role] ?? u.role} tone="gold" />
            </View>
          ))}
        </View>

        <Text style={styles.footerNote}>
          Every login is recorded with device and timestamp. Protected by role-based access and a full audit trail.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: spacing.xl, paddingTop: 72, gap: spacing.xl },
  brand: { alignItems: 'center', gap: 8 },
  mark: { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.gold + '55', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  brandTitle: { ...typography.title, color: colors.textPrimary, fontSize: 22 },
  brandSubtitle: { color: colors.textSecondary, fontSize: 13 },
  form: { gap: spacing.xs },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginTop: spacing.sm, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.textPrimary,
    fontSize: 15,
  },
  error: { color: colors.danger, fontSize: 13, marginTop: spacing.sm },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  demoList: { gap: spacing.sm },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md },
  demoName: { color: colors.textPrimary, fontWeight: '600', fontSize: 14 },
  demoPhone: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  footerNote: { color: colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16 },
});
