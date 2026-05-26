import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Policy } from '@/store/useAppStore';
import { deletePolicy } from '@/services/api';

const POLICY_COLORS: Record<string, string> = {
  AUTO: '#FFF3E0',
  HOME: '#E3F2FD',
  HEALTH: '#F3E5F5',
  TRAVEL: '#E8F5E9',
  LIFE: '#E1F5FE',
  PROFESSIONAL: '#FFF8E1',
};

const POLICY_ICONS: Record<string, string> = {
  AUTO: 'car-outline',
  HOME: 'home-outline',
  HEALTH: 'medical-outline',
  TRAVEL: 'airplane-outline',
  LIFE: 'heart-outline',
  PROFESSIONAL: 'briefcase-outline',
};

const POLICY_LABELS: Record<string, string> = {
  AUTO: 'Auto',
  HOME: 'Habitation',
  HEALTH: 'Santé',
  TRAVEL: 'Voyage',
  LIFE: 'Vie',
  PROFESSIONAL: 'Pro',
};

interface Props {
  policy: Policy;
  onPress: () => void;
  onDelete: () => void;
}

export default function PolicyFolder({ policy, onPress, onDelete }: Props) {
  const bgColor = POLICY_COLORS[policy.policyType] ?? '#F1F5F9';
  const icon = POLICY_ICONS[policy.policyType] ?? 'document-outline';

  const statusColor = policy.expiryStatus === 'EXPIRED' ? '#EF4444'
      : policy.expiryStatus === 'CRITICAL' ? '#EF4444'
      : policy.expiryStatus === 'WARNING' ? '#F59E0B'
      : '#22C55E';

  const statusIcon = policy.expiryStatus === 'OK' ? 'checkmark-circle' : 'warning';

  const handleDelete = () => {
    Alert.alert(
      'Supprimer la police',
      `Voulez-vous supprimer votre contrat ${policy.insurerName} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePolicy(policy.id);
              onDelete();
            } catch {
              Alert.alert('Erreur', 'Impossible de supprimer cette police.');
            }
          },
        },
      ]
    );
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.card, { backgroundColor: bgColor }]}>
        <View style={styles.left}>
          <View style={styles.iconContainer}>
            <Ionicons name={icon as any} size={22} color="#0F172A" />
          </View>
          <View style={styles.info}>
            <Text style={styles.type}>{POLICY_LABELS[policy.policyType] ?? policy.policyType}</Text>
            <Text style={styles.insurer}>{policy.insurerName}</Text>
            <Text style={styles.expiry}>
              Expire {formatDate(policy.endDate)}
            </Text>
          </View>
        </View>
        <View style={styles.right}>
          <Ionicons name={statusIcon as any} size={18} color={statusColor} />
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} hitSlop={8}>
            <Ionicons name="trash-outline" size={16} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-');
  const months = ['jan', 'fév', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sep', 'oct', 'nov', 'déc'];
  return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  type: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  insurer: { fontSize: 12, color: '#64748B', marginTop: 1 },
  expiry: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  right: { alignItems: 'center', gap: 8 },
  deleteBtn: { padding: 4 },
});
