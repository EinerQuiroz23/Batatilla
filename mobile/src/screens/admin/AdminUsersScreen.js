import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ROLE_LABELS, ROLES } from '../../config/constants';
import {
  createUserOfflineFirst,
  listUsersOffline,
  toggleUserActiveLocal
} from '../../services/auth.service';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';

const ROLE_OPTIONS = [
  { key: ROLES.VENDOR, label: 'Vendedor' },
  { key: ROLES.PRODUCER, label: 'Productor' },
  { key: ROLES.ADMIN, label: 'Admin / Cajera' }
];

export function AdminUsersScreen() {
  const [users, setUsers] = useState([]);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.VENDOR);
  const [feedback, setFeedback] = useState('');

  function loadUsers() {
    setUsers(listUsersOffline());
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreate() {
    setFeedback('');
    try {
      await createUserOfflineFirst({ username, fullName, password, role });
      setFullName('');
      setUsername('');
      setPassword('');
      setFeedback('Usuario creado correctamente.');
      loadUsers();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  function handleToggle(user) {
    toggleUserActiveLocal(user);
    loadUsers();
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nuevo usuario</Text>

        <TextInput
          style={styles.input}
          placeholder="Nombre completo"
          placeholderTextColor={COLORS.gray500}
          value={fullName}
          onChangeText={setFullName}
        />
        <TextInput
          style={styles.input}
          placeholder="Usuario (ej: vendedor3)"
          placeholderTextColor={COLORS.gray500}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={COLORS.gray500}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <View style={styles.rolesRow}>
          {ROLE_OPTIONS.map((opt) => {
            const active = role === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[styles.roleChip, active && styles.roleChipActive]}
                onPress={() => setRole(opt.key)}
              >
                <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

        <PrimaryButton title="Crear usuario" onPress={handleCreate} />
      </View>

      <Text style={styles.sectionTitle}>Equipo registrado ({users.length})</Text>
      <View style={styles.card}>
        {users.map((u) => (
          <View key={u.id} style={styles.userRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{u.full_name}</Text>
              <Text style={styles.userMeta}>
                @{u.username} · {ROLE_LABELS[u.role]}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.statusBtn, !u.active && styles.statusBtnOff]}
              onPress={() => handleToggle(u)}
            >
              <Text style={[styles.statusText, !u.active && styles.statusTextOff]}>
                {u.active ? 'Activo' : 'Inactivo'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 32
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    padding: SPACING.md,
    marginBottom: SPACING.md
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 10
  },
  rolesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12
  },
  roleChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center'
  },
  roleChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray700
  },
  roleChipTextActive: {
    color: COLORS.primary
  },
  feedback: {
    fontSize: 13,
    color: COLORS.primary,
    marginBottom: 8,
    fontWeight: '600'
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  userMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  statusBtn: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full
  },
  statusBtnOff: {
    backgroundColor: COLORS.surfaceMuted
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary
  },
  statusTextOff: {
    color: COLORS.gray500
  }
});
