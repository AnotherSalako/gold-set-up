import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { colors, radius, spacing } from '@/constants/theme';
import { useCreateCustomer } from '@/lib/hooks/useCustomers';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Button } from '@/components/ui/Button';

export default function NewCustomer() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [idNote, setIdNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const create = useCreateCustomer();

  const onSubmit = async () => {
    setError(null);
    if (!name || !phone) {
      setError('Name and phone number are required.');
      return;
    }
    try {
      await create.mutateAsync({ name, phone, idNote });
      router.back();
    } catch (e: any) {
      setError(e.message ?? 'Could not save this customer.');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="Add customer" showBack />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <Field label="Full name">
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Customer or business name" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Phone number">
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="080xxxxxxxx" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="ID / verification note (optional)">
          <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} value={idNote} onChangeText={setIdNote} multiline placeholder="e.g. NIN verified, CAC number" placeholderTextColor={colors.textMuted} />
        </Field>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: spacing.sm }} />
        <Button label="Save customer" onPress={onSubmit} loading={create.isPending} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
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
  error: { color: colors.danger, fontSize: 13 },
});
