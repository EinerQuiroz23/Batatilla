import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { OfflineBadge } from '../components/OfflineBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

const DEMO_ACCOUNTS = [
  { label: 'Admin / Cajera', user: 'admin', pass: '123456' },
  { label: 'Vendedor 1', user: 'vendedor1', pass: '123456' },
  { label: 'Productor', user: 'productor1', pass: '123456' }
];

export function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(customUser = username, customPass = password) {
    setError('');
    setLoading(true);
    try {
      await signIn(customUser, customPass);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <OfflineBadge />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>AB</Text>
            </View>
            <Text style={styles.brand}>AGUA BATATILLA</Text>
            <Text style={styles.location}>Acandí, Chocó · Distribución Offline</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Iniciar sesión</Text>
            <Text style={styles.cardDesc}>
              Ingresa con tu usuario para continuar, incluso sin conexión a internet.
            </Text>

            <Text style={styles.label}>Usuario</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: vendedor1"
              placeholderTextColor={COLORS.gray500}
              autoCapitalize="none"
              autoCorrect={false}
              value={username}
              onChangeText={setUsername}
            />

            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••"
              placeholderTextColor={COLORS.gray500}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PrimaryButton
              title={loading ? 'Ingresando...' : 'Entrar'}
              onPress={() => handleLogin()}
              disabled={loading}
              style={{ marginTop: 10 }}
            />
          </View>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Accesos rápidos de prueba (clave: 123456)</Text>
            <View style={styles.demoRow}>
              {DEMO_ACCOUNTS.map((acc) => (
                <TouchableOpacity
                  key={acc.user}
                  style={styles.demoChip}
                  onPress={() => {
                    setUsername(acc.user);
                    setPassword(acc.pass);
                    handleLogin(acc.user, acc.pass);
                  }}
                >
                  <Text style={styles.demoChipText}>{acc.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  flex: {
    flex: 1
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg
  },
  hero: {
    alignItems: 'center',
    marginBottom: SPACING.lg
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 2,
    borderColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  logoText: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.5
  },
  location: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.gray200
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  cardDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 14
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 6
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 12
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 6
  },
  demoBox: {
    marginTop: SPACING.lg,
    alignItems: 'center'
  },
  demoTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8
  },
  demoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8
  },
  demoChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary
  }
});
