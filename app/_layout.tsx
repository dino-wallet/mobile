import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';

export default function RootLayout() {
  const router = useRouter();
  const { setToken, setUser } = useAppStore();

  useEffect(() => {
    const checkAuth = async () => {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) {
        router.replace('/login');
      }
    };
    checkAuth();
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="policy/[id]" />
        <Stack.Screen name="policy/upload" />
        <Stack.Screen name="login" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
