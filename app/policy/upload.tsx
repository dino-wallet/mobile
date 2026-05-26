import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { uploadPolicy } from '@/services/api';

type Step = 1 | 2 | 3 | 4 | 5;

const POLICY_TYPES = [
  { id: 'AUTO', label: 'Auto', icon: 'car-outline', active: true },
  { id: 'HOME', label: 'Habitat', icon: 'home-outline', active: false },
  { id: 'HEALTH', label: 'Santé', icon: 'medical-outline', active: false },
  { id: 'TRAVEL', label: 'Voyage', icon: 'airplane-outline', active: false },
];

export default function UploadScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [policyType, setPolicyType] = useState('AUTO');
  const [frontPageUri, setFrontPageUri] = useState<string | null>(null);
  const [backPageUri, setBackPageUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [processingMessage, setProcessingMessage] = useState('');

  const pickImage = async (side: 'front' | 'back') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      if (side === 'front') setFrontPageUri(result.assets[0].uri);
      else setBackPageUri(result.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    if (!frontPageUri) {
      Alert.alert('Document requis', 'Veuillez ajouter le recto du contrat.');
      return;
    }

    setStep(3);
    setIsProcessing(true);

    const messages = [
      'Dino lit votre contrat...',
      'Suppression des données personnelles...',
      'Extraction des garanties...',
    ];

    let i = 0;
    setProcessingMessage(messages[0]);
    const interval = setInterval(() => {
      i++;
      if (i < messages.length) setProcessingMessage(messages[i]);
    }, 2000);

    try {
      const front = await uriToBlob(frontPageUri);
      const back = backPageUri ? await uriToBlob(backPageUri) : undefined;

      const policy = await uploadPolicy(front, policyType, back);
      clearInterval(interval);
      setResult(policy);
      setStep(5);
    } catch (err) {
      clearInterval(interval);
      setIsProcessing(false);
      Alert.alert('Erreur', "Impossible d'extraire les données du document. Réessayez.");
      setStep(2);
    }
  };

  if (step === 1) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close" size={22} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.stepTitle}>Quel type de contrat ?</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.stepContent}>
          <View style={styles.typeGrid}>
            {POLICY_TYPES.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeCard,
                  !type.active && styles.typeCardDisabled,
                  policyType === type.id && type.active && styles.typeCardSelected,
                ]}
                onPress={() => type.active && setPolicyType(type.id)}
                disabled={!type.active}
              >
                <Ionicons
                  name={type.icon as any}
                  size={26}
                  color={!type.active ? '#94A3B8' : policyType === type.id ? '#16A34A' : '#0F172A'}
                />
                <Text style={[styles.typeLabel, !type.active && styles.typeLabelDisabled]}>
                  {type.label}
                </Text>
                {!type.active && (
                  <Text style={styles.comingSoon}>Bientôt</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep(2)}>
            <Text style={styles.primaryBtnText}>Continuer</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 2) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep(1)}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.stepTitle}>Ajoutez votre contrat</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.stepContent}>
          <TouchableOpacity
            style={[styles.uploadCard, frontPageUri && styles.uploadCardDone]}
            onPress={() => pickImage('front')}
          >
            <Ionicons
              name={frontPageUri ? 'checkmark-circle' : 'document-outline'}
              size={28}
              color={frontPageUri ? '#22C55E' : '#64748B'}
            />
            <Text style={styles.uploadLabel}>
              {frontPageUri ? 'Recto ajouté' : 'Recto du contrat'}
            </Text>
            <Text style={styles.uploadHint}>Photo ou PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.uploadCard, backPageUri && styles.uploadCardDone]}
            onPress={() => pickImage('back')}
          >
            <Ionicons
              name={backPageUri ? 'checkmark-circle' : 'document-text-outline'}
              size={28}
              color={backPageUri ? '#22C55E' : '#64748B'}
            />
            <Text style={styles.uploadLabel}>
              {backPageUri ? 'Verso ajouté' : 'Verso du contrat'}
            </Text>
            <Text style={styles.uploadHint}>Optionnel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, !frontPageUri && styles.primaryBtnDisabled]}
            onPress={handleUpload}
            disabled={!frontPageUri}
          >
            <Text style={styles.primaryBtnText}>Analyser avec Dino</Text>
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 3) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <View style={styles.dinoLoader}>
            <Text style={styles.dinoLoaderText}>D</Text>
          </View>
          <Text style={styles.loadingMessage}>{processingMessage}</Text>
          <ActivityIndicator color="#16A34A" style={{ marginTop: 16 }} />
          <Text style={styles.loadingSubtitle}>
            Vos données personnelles sont supprimées avant tout traitement.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 5 && result) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>Police ajoutée !</Text>
          <Text style={styles.successSubtitle}>
            Votre {result.insurerName} {result.policyType?.toLowerCase()} est maintenant dans votre portefeuille Dino.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace('/wallet')}
          >
            <Text style={styles.primaryBtnText}>Voir mon portefeuille</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => { setStep(1); setFrontPageUri(null); setBackPageUri(null); setResult(null); }}
          >
            <Text style={styles.secondaryBtnText}>Ajouter une autre police</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

async function uriToBlob(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return await response.blob();
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 8,
  },
  stepTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  stepContent: { flex: 1, padding: 20, gap: 16 },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  typeCard: {
    width: '47%',
    aspectRatio: 1.2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  typeCardSelected: { borderColor: '#16A34A', backgroundColor: '#F0FDF4' },
  typeCardDisabled: { backgroundColor: '#F8FAFC', opacity: 0.6 },
  typeLabel: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  typeLabelDisabled: { color: '#94A3B8' },
  comingSoon: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  uploadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  uploadCardDone: { borderColor: '#22C55E', borderStyle: 'solid', backgroundColor: '#F0FDF4' },
  uploadLabel: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  uploadHint: { fontSize: 12, color: '#94A3B8' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 8,
  },
  primaryBtnDisabled: { backgroundColor: '#94A3B8' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  secondaryBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  secondaryBtnText: { color: '#64748B', fontSize: 14, fontWeight: '500' },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 16,
  },
  dinoLoader: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dinoLoaderText: { fontSize: 32, fontWeight: '800', color: '#FFFFFF' },
  loadingMessage: { fontSize: 16, fontWeight: '600', color: '#0F172A', textAlign: 'center' },
  loadingSubtitle: { fontSize: 12, color: '#94A3B8', textAlign: 'center', lineHeight: 18 },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 16,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  successTitle: { fontSize: 24, fontWeight: '700', color: '#0F172A' },
  successSubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22 },
});
