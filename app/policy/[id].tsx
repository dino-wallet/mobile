import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchPolicy } from '@/services/api';
import { Policy } from '@/store/useAppStore';

const EXPIRY_COLORS = {
  OK: '#22C55E',
  WARNING: '#F59E0B',
  CRITICAL: '#EF4444',
  EXPIRED: '#EF4444',
};

export default function PolicyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPolicy(id)
        .then((data) => setPolicy(data as Policy))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator color="#16A34A" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  if (!policy) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ textAlign: 'center', marginTop: 40, color: '#64748B' }}>
          Police introuvable
        </Text>
      </SafeAreaView>
    );
  }

  const statusColor = EXPIRY_COLORS[policy.expiryStatus] ?? '#22C55E';
  const expiryProgress = Math.max(0, Math.min(1, policy.daysUntilExpiry / 365));
  const formatMad = (centimes: number) =>
    `${Math.round(centimes / 100).toLocaleString('fr-MA')} MAD`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.title}>Détail de la police</Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.insurerCard}>
          <View style={styles.insurerLogo}>
            <Ionicons name="shield-checkmark" size={28} color="#16A34A" />
          </View>
          <View>
            <Text style={styles.insurerName}>{policy.insurerName}</Text>
            <Text style={styles.policyMeta}>
              {policy.policyType} · {policy.policyNumber ?? 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Prime annuelle</Text>
            <Text style={styles.statValue}>{formatMad(policy.annualPremiumCentimes)}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Franchise</Text>
            <Text style={styles.statValue}>{formatMad(policy.franchiseCentimes)}</Text>
          </View>
        </View>

        <View style={styles.expirySection}>
          <View style={styles.expiryHeader}>
            <Text style={styles.sectionTitle}>Expiration</Text>
            <View style={[styles.expiryBadge, { backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.expiryBadgeText, { color: statusColor }]}>
                {policy.daysUntilExpiry > 0 ? `${policy.daysUntilExpiry}j` : 'Expiré'}
              </Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${expiryProgress * 100}%`,
                  backgroundColor: statusColor,
                },
              ]}
            />
          </View>
          {policy.endDate && (
            <Text style={styles.expiryDate}>
              Expire le {policy.endDate}
            </Text>
          )}
        </View>

        {policy.coverages.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Garanties</Text>
            {policy.coverages.map((c, i) => (
              <View key={i} style={styles.listItem}>
                <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                <Text style={styles.listItemText}>{c}</Text>
              </View>
            ))}
          </View>
        )}

        {policy.exclusions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Exclusions</Text>
            {policy.exclusions.map((e, i) => (
              <View key={i} style={styles.listItem}>
                <Ionicons name="close-circle" size={16} color="#EF4444" />
                <Text style={styles.listItemText}>{e}</Text>
              </View>
            ))}
          </View>
        )}

        {(policy.vehicleBrand || policy.vehicleModel) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Véhicule</Text>
            <Text style={styles.vehicleText}>
              {[policy.vehicleBrand, policy.vehicleModel].filter(Boolean).join(' ')}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => router.push('/ask')}
        >
          <Ionicons name="chatbubble-outline" size={18} color="#16A34A" />
          <Text style={styles.chatButtonText}>Poser une question à Dino</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 48, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  insurerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  insurerLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insurerName: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  policyMeta: { fontSize: 13, color: '#64748B', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statLabel: { fontSize: 11, color: '#64748B', fontWeight: '500' },
  statValue: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 4 },
  expirySection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  expiryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expiryBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  expiryBadgeText: { fontSize: 12, fontWeight: '700' },
  progressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  expiryDate: { fontSize: 12, color: '#64748B' },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listItemText: { fontSize: 13, color: '#334155', flex: 1 },
  vehicleText: { fontSize: 14, color: '#334155', fontWeight: '500' },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  chatButtonText: { fontSize: 14, fontWeight: '600', color: '#16A34A' },
});
