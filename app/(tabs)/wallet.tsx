import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePolicies } from '@/hooks/usePolicies';
import { useAppStore } from '@/store/useAppStore';
import PolicyFolder from '@/components/ui/PolicyFolder';

const COLORS = {
  green: '#16A34A',
  dark: '#0F172A',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  secondary: '#64748B',
};

export default function WalletScreen() {
  const router = useRouter();
  const { user } = useAppStore();
  const { policies, loading, error, refresh } = usePolicies();

  useEffect(() => {
    refresh();
  }, []);

  const firstName = user?.name?.split(' ')[0] ?? 'là';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour, {firstName}</Text>
            <Text style={styles.subtitle}>
              {loading ? '...' : `${policies.length} contrat${policies.length !== 1 ? 's' : ''} actif${policies.length !== 1 ? 's' : ''}`}
            </Text>
          </View>
          <TouchableOpacity style={styles.avatarButton}>
            <Ionicons name="person-circle-outline" size={32} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.green} style={{ marginTop: 40 }} />
        ) : error ? (
          <Text style={styles.errorText}>Impossible de charger vos contrats</Text>
        ) : policies.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.secondary} />
            <Text style={styles.emptyTitle}>Aucun contrat pour l'instant</Text>
            <Text style={styles.emptySubtitle}>
              Ajoutez votre premier contrat d'assurance
            </Text>
          </View>
        ) : (
          <View style={styles.policiesList}>
            {policies.map((policy) => (
              <PolicyFolder
                key={policy.id}
                policy={policy}
                onPress={() => router.push(`/policy/${policy.id}`)}
                onDelete={() => refresh()}
              />
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/policy/upload')}
        >
          <Ionicons name="add" size={20} color={COLORS.surface} />
          <Text style={styles.addButtonText}>Ajouter une police</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1 },
  content: { padding: 24, paddingBottom: 120 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 2 },
  avatarButton: { padding: 4 },
  policiesList: { gap: 12 },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A', marginTop: 8 },
  emptySubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 24,
  },
  addButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  errorText: { color: '#EF4444', textAlign: 'center', marginTop: 24 },
});
