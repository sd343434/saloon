import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Empty, Txt } from './ui';
import { useT } from '@/lib/i18n';
import { markRead, sendMessage, useApp } from '@/lib/store';
import { colors, fonts } from '@/lib/theme';
import type { Message } from '@/lib/types';

/** One salon–customer conversation, seen from `me`'s side. */
export function ChatView({
  salonId, customerId, customerName, me, hint,
}: { salonId: string; customerId: string; customerName: string; me: Message['from']; hint?: string }) {
  const app = useApp();
  const T = useT();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const list = app.messages.filter((m) => m.salonId === salonId && m.customerId === customerId);

  useEffect(() => {
    markRead(salonId, customerId, me);
  }, [salonId, customerId, me, list.length]);

  const send = () => {
    sendMessage(salonId, customerId, customerName, me, text);
    setText('');
  };

  const clock = (iso: string) => {
    const d = new Date(iso);
    return T.time(d.getHours() * 60 + d.getMinutes());
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{ padding: 18, gap: 10, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        {list.length ? (
          list.map((m) => {
            const mine = m.from === me;
            return (
              <View
                key={m.id}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18,
                  backgroundColor: mine ? colors.primary : colors.card, borderWidth: 1, borderColor: mine ? colors.primary : colors.border,
                }}>
                <Txt color={mine ? '#fff' : colors.text}>{m.text}</Txt>
                <Txt size={11} color={mine ? 'rgba(255,255,255,0.7)' : colors.muted}>{clock(m.at)}</Txt>
              </View>
            );
          })
        ) : (
          <Empty icon="chatbubbles-outline" text={hint ?? T.t('noMessages')} />
        )}
      </ScrollView>
      <View style={{ backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 14, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={T.t('typeMessage')}
            accessibilityLabel={T.t('typeMessage')}
            placeholderTextColor="#A9B5B1"
            onSubmitEditing={send}
            returnKeyType="send"
            style={{ flex: 1, minHeight: 48, borderRadius: 24, backgroundColor: colors.field, paddingHorizontal: 18, fontFamily: fonts.medium, fontSize: 15, color: colors.text, outlineWidth: 0, outlineColor: 'transparent' }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={T.t('send')}
            disabled={!text.trim()}
            onPress={send}
            style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.4 }}>
            <Ionicons name={T.rtl ? 'arrow-back' : 'arrow-forward'} size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
