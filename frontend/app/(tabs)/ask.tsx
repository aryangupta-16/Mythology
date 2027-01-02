import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { Button, Card, Ground, T, Tap } from '@/components/ui';
import { ask, ChatError, report, type ChatErrorKind } from '@/lib/chat';
import { saveChat, useApp, useText, type Chat, type ChatMessage } from '@/lib/store';
import { gradients, MAX_READING, radius, useLayout, useTheme } from '@/lib/theme';
import { LinearGradient } from 'expo-linear-gradient';

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const STARTERS: [string, string][] = [
  ['Why do we light a lamp before God?', 'भगवान के सामने दीपक क्यों जलाते हैं?'],
  ['I failed at something important. What does the Gita say?', 'ज़रूरी काम में असफलता मिली। गीता क्या कहती है?'],
  ['Tell me a story about friendship', 'मित्रता की एक कथा सुनाइए'],
  ['What should I do on Ekadashi?', 'एकादशी पर क्या करना चाहिए?'],
];

const ERRORS: Record<ChatErrorKind, [string, string]> = {
  offline: ['Could not connect. Please check your internet and try again.', 'संपर्क नहीं हो सका। इंटरनेट देखकर फिर कोशिश करें।'],
  busy: ['The guide is resting right now. Please try again in a little while. Everything else in the app still works.', 'मार्गदर्शक अभी विश्राम में है। थोड़ी देर बाद कोशिश करें। ऐप का बाकी सब काम कर रहा है।'],
  limit: ['You have asked many questions in a short time. Please try again a little later.', 'आपने थोड़े समय में कई प्रश्न पूछे हैं। कृपया कुछ देर बाद कोशिश करें।'],
  failed: ['The answer did not come through. Please try again.', 'उत्तर नहीं आ सका। कृपया फिर कोशिश करें।'],
  stopped: ['Stopped.', 'रोक दिया गया।'],
};

export default function Ask() {
  const params = useLocalSearchParams<{ q?: string; chat?: string }>();
  const router = useRouter();
  const { state, update } = useApp();
  const { t, p, lang } = useText();
  const { gutter, wide } = useLayout();
  const insets = useSafeAreaInsets();
  const c = useTheme();

  const [chat, setChat] = useState<Chat>(() => ({ id: newId(), updated: 0, messages: [] }));
  const [draft, setDraft] = useState('');
  const [live, setLive] = useState<string | null>(null);
  const [error, setError] = useState<ChatErrorKind | null>(null);
  const call = useRef<ReturnType<typeof ask> | null>(null);
  const partial = useRef('');
  const scroll = useRef<ScrollView>(null);
  const busy = live !== null;

  const stop = useCallback(() => call.current?.stop(), []);
  useEffect(() => stop, [stop]);

  // Arriving from another page: a ready question, or a past conversation to open.
  const chats = state.chats;
  useEffect(() => {
    if (params.chat) {
      const found = chats.find((x) => x.id === params.chat);
      stop();
      if (found) setChat(found);
      setError(null);
      router.setParams({ chat: undefined });
    } else if (params.q) {
      setDraft(params.q);
      router.setParams({ q: undefined });
    }
  }, [params.chat, params.q, chats, router, stop]);

  const run = async (base: Chat) => {
    setError(null);
    setLive('');
    partial.current = '';
    const mine = ask(base.messages, lang, (text) => {
      partial.current = text;
      setLive(text);
    });
    call.current = mine;
    const keep = (messages: ChatMessage[]) => {
      const next = { ...base, updated: Date.now(), messages };
      update((s) => ({ chats: saveChat(s.chats, next) }));
      // If another conversation was opened meanwhile, this one is only stored.
      setChat((now) => (now.id === base.id ? next : now));
    };
    try {
      const { text, sources } = await mine.promise;
      keep([...base.messages, { id: newId(), role: 'assistant', text, sources }]);
    } catch (e) {
      const kind = e instanceof ChatError ? e.kind : 'failed';
      if (kind === 'stopped' && partial.current) keep([...base.messages, { id: newId(), role: 'assistant', text: partial.current }]);
      else if (kind !== 'stopped') setError(kind);
    } finally {
      if (call.current === mine) {
        call.current = null;
        setLive(null);
      }
    }
  };

  const send = (text: string) => {
    const clean = text.trim().slice(0, 1000);
    if (!clean || busy) return;
    const next = { ...chat, messages: [...chat.messages, { id: newId(), role: 'user' as const, text: clean }] };
    setChat(next);
    setDraft('');
    // On a phone the keyboard would cover most of the answer while it is being written.
    if (Platform.OS !== 'web') Keyboard.dismiss();
    void run(next);
  };

  const fresh = () => {
    stop();
    setChat({ id: newId(), updated: 0, messages: [] });
    setError(null);
  };

  if (!state.aiConsent) return <Consent onAgree={() => update(() => ({ aiConsent: true }))} />;

  const hindiInput = /[\u0900-\u097f]/.test(draft || t('', 'अ'));
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Ground />
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => chat.messages.length && scroll.current?.scrollToEnd({ animated: !busy })}
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 20, paddingBottom: 24, paddingHorizontal: gutter, width: '100%', maxWidth: MAX_READING + gutter * 2, alignSelf: 'center', gap: 20 }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <T v="title" accessibilityRole="header">
            {t('Ask', 'पूछें')}
          </T>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {chat.messages.length ? <Link label={t('New', 'नया')} onPress={fresh} /> : null}
            {state.chats.length ? <Link label={t('Past', 'पुराने')} onPress={() => router.push('/chats')} /> : null}
          </View>
        </View>

        {chat.messages.length ? (
          chat.messages.map((m, i) => (m.role === 'user' ? <Question key={m.id} text={m.text} /> : <Answer key={m.id} message={m} question={chat.messages[i - 1]?.text ?? ''} />))
        ) : (
          <View style={{ gap: 24, paddingTop: 8 }}>
            <T size={18} color={c.soft}>
              {t('Ask about a story, a custom, a verse, or something on your mind.', 'किसी कथा, परंपरा, श्लोक या मन की किसी बात के बारे में पूछें।')}
            </T>
            <View style={{ gap: 10 }}>
              {STARTERS.map((x) => (
                <Tap key={x[0]} label={p(x)} onPress={() => send(p(x))} style={{ padding: 18, borderRadius: radius.m, backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
                  <T v="label">{p(x)}</T>
                </Tap>
              ))}
            </View>
          </View>
        )}

        {live !== null ? (
          live ? (
            <T size={17}>{live}</T>
          ) : (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }} accessibilityLiveRegion="polite">
              <ActivityIndicator color={c.accent} />
              <T color={c.soft}>{t('Looking through the stories and scriptures', 'कथाओं और ग्रंथों में देख रहे हैं')}</T>
            </View>
          )
        ) : null}
        {error ? (
          <Card style={{ gap: 14, alignItems: 'flex-start' }}>
            <T>{p(ERRORS[error])}</T>
            <Button kind="quiet" label={t('Try again', 'फिर कोशिश करें')} onPress={() => void run(chat)} />
          </Card>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: gutter, paddingBottom: wide ? insets.bottom + 20 : 12, paddingTop: 8, width: '100%', maxWidth: MAX_READING + gutter * 2, alignSelf: 'center', gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: c.solid, borderRadius: 28, borderWidth: 1, borderColor: c.line, paddingLeft: 20, paddingRight: 6, paddingVertical: 6 }}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            {...(Platform.OS === 'web' ? { rows: 1 } : null)}
            maxLength={1000}
            accessibilityLabel={t('Your question', 'आपका प्रश्न')}
            placeholder={t('Type your question', 'अपना प्रश्न लिखें')}
            placeholderTextColor={c.soft}
            onKeyPress={(e) => {
              // Enter sends on a keyboard, Shift and Enter adds a line.
              if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !(e as unknown as KeyboardEvent).shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            style={{ flex: 1, maxHeight: 130, minHeight: 44, paddingTop: 11, paddingBottom: 11, fontSize: 16, lineHeight: 22, color: c.ink, fontFamily: hindiInput ? 'AnekDevanagari_400Regular' : 'Outfit_400Regular', outlineStyle: 'none' } as object}
          />
          <Tap label={busy ? t('Stop', 'रोकें') : t('Send', 'भेजें')} disabled={!busy && !draft.trim()} onPress={() => (busy ? stop() : send(draft))} style={{ borderRadius: 22, overflow: 'hidden' }}>
            <LinearGradient colors={gradients.brand} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={busy ? 'pause' : 'send'} size={20} color="#FFFFFF" />
            </LinearGradient>
          </Tap>
        </View>
        <T v="small" size={12.5} color={c.soft} center>
          {t('Answers are written by AI and can be wrong. Check important matters with someone you trust.', 'उत्तर AI लिखता है और उनमें भूल हो सकती है। ज़रूरी बातों की पुष्टि किसी विश्वसनीय व्यक्ति से करें।')}
        </T>
      </View>
    </KeyboardAvoidingView>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Tap label={label} onPress={onPress} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
      <T v="label" color={c.accent}>
        {label}
      </T>
    </Tap>
  );
}

function Question({ text }: { text: string }) {
  const c = useTheme();
  return (
    <View style={{ alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: c.pill, borderRadius: radius.m, borderBottomRightRadius: 6, paddingHorizontal: 18, paddingVertical: 12 }}>
      <T color={c.onPill}>{text}</T>
    </View>
  );
}

const REASONS: [string, string, string][] = [
  ['wrong', 'It is wrong', 'यह गलत है'],
  ['disrespectful', 'It is disrespectful', 'यह अनादरपूर्ण है'],
  ['harmful', 'It could cause harm', 'इससे हानि हो सकती है'],
];

function Answer({ message, question }: { message: ChatMessage; question: string }) {
  const { t, p } = useText();
  const c = useTheme();
  const [step, setStep] = useState<'idle' | 'choose' | 'sent' | 'failed'>('idle');
  return (
    <View style={{ gap: 12 }}>
      <T size={17} selectable>
        {message.text}
      </T>
      {message.sources?.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {message.sources.map((s) => (
            <Tap key={`${s.type}${s.id}`} href={`/${s.type}/${s.id}` as Href} label={t(`Read: ${s.title[0]}`, `पढ़ें: ${s.title[1]}`)} style={{ minHeight: 40, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: c.line, backgroundColor: c.card }}>
              <T v="strong">{p(s.title)}</T>
            </Tap>
          ))}
        </View>
      ) : null}
      {step === 'idle' ? (
        <Tap label={t('Report this answer', 'इस उत्तर की शिकायत करें')} onPress={() => setStep('choose')} style={{ alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center' }}>
          <T v="small" color={c.soft}>
            {t('Report this answer', 'इस उत्तर की शिकायत करें')}
          </T>
        </Tap>
      ) : step === 'choose' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {REASONS.map(([key, en, hi]) => (
            <Button key={key} kind="quiet" label={t(en, hi)} onPress={() => void report(question, message.text, key).then((ok) => setStep(ok ? 'sent' : 'failed'))} />
          ))}
          <Button kind="quiet" label={t('Cancel', 'रहने दें')} onPress={() => setStep('idle')} />
        </View>
      ) : (
        <T v="small" color={c.soft} accessibilityLiveRegion="polite">
          {step === 'sent' ? t('Thank you. We will look at it.', 'धन्यवाद। हम इसे देखेंगे।') : t('The report could not be sent. Please try later.', 'शिकायत भेजी नहीं जा सकी। बाद में कोशिश करें।')}
        </T>
      )}
    </View>
  );
}

function Consent({ onAgree }: { onAgree: () => void }) {
  const { t } = useText();
  const { gutter } = useLayout();
  const c = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: gutter }}>
      <Ground />
      <Card style={{ gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        <T v="title" accessibilityRole="header">
          {t('Before you ask', 'पूछने से पहले')}
        </T>
        <T>{t('Answers here are written by AI from the stories, verses and guides in this app. They can be wrong, and they do not replace a guru, a priest, a doctor or a lawyer.', 'यहाँ उत्तर AI लिखता है, इसी ऐप की कथाओं, श्लोकों और मार्गदर्शिकाओं के आधार पर। उनमें भूल हो सकती है, और वे गुरु, पुरोहित, डॉक्टर या वकील का स्थान नहीं लेते।')}</T>
        <T>{t('Your questions are sent to OpenAI to write the answer. Please do not include private details.', 'उत्तर लिखने के लिए आपके प्रश्न OpenAI को भेजे जाते हैं। कृपया निजी जानकारी न लिखें।')}</T>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
          <Button label={t('I understand', 'ठीक है, समझ लिया')} onPress={onAgree} />
          <Button kind="quiet" label={t('Privacy', 'गोपनीयता')} href="/privacy" />
        </View>
        <T v="small" color={c.soft}>
          {t('Everything else in the app works without this.', 'ऐप का बाकी सब इसके बिना भी चलता है।')}
        </T>
      </Card>
    </View>
  );
}
