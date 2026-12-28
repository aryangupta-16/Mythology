import { Component, type ReactNode } from 'react';
import { View } from 'react-native';
import { useText } from '@/lib/store';
import { Button, Ground, T } from './ui';

function Fallback({ onRetry }: { onRetry: () => void }) {
  const { t } = useText();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 32, gap: 12 }}>
      <Ground />
      <T v="title">{t('Something went wrong', 'कुछ गड़बड़ हो गई')}</T>
      <T>{t('Your saved items and progress are safe.', 'आपकी सहेजी हुई चीज़ें और प्रगति सुरक्षित हैं।')}</T>
      <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
        <Button label={t('Try again', 'फिर कोशिश करें')} onPress={onRetry} />
      </View>
    </View>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <Fallback onRetry={() => this.setState({ failed: false })} /> : this.props.children;
  }
}
