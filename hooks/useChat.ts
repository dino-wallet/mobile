import { useState, useCallback, useRef } from 'react';
import { streamChat } from '@/services/sse';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function useChat(initialMessage: Message) {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [isStreaming, setIsStreaming] = useState(false);
  const conversationIdRef = useRef(`conv-${Date.now()}`);

  const sendMessage = useCallback(async (text: string, language: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    const assistantId = `assistant-${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

    await streamChat(
      text,
      language,
      conversationIdRef.current,
      (token) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + token } : m
          )
        );
      },
      () => setIsStreaming(false),
      (err) => {
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: 'Désolé, une erreur est survenue. Réessayez.' }
              : m
          )
        );
      }
    );
  }, []);

  return { messages, sendMessage, isStreaming };
}
