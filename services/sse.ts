import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080';

export type ChatChunkHandler = (token: string) => void;
export type ChatDoneHandler = () => void;
export type ChatErrorHandler = (error: Error) => void;

export async function streamChat(
  message: string,
  language: string,
  conversationId: string,
  onChunk: ChatChunkHandler,
  onDone: ChatDoneHandler,
  onError: ChatErrorHandler
): Promise<void> {
  const token = await SecureStore.getItemAsync('accessToken');

  try {
    const response = await fetch(`${BASE_URL}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({ message, language, conversationId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('event:done')) {
          onDone();
          return;
        }
        if (line.startsWith('data:')) {
          const data = line.slice(5);
          if (data.trim()) {
            onChunk(data);
          }
        }
      }
    }

    onDone();
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}
