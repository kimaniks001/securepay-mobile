import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { copy } from './copy';
import { useMiniTest } from './MiniTestProvider';
import { testBoundary, type MiniRoute } from './testProfile';

export const palette = {
  paper: '#FFFCF6', text: '#1B3829', muted: '#526A5B', green: '#245940',
  pale: '#EDF4EB', border: '#D4E1D6', cream: '#F6F0E5', white: '#FFFFFF',
};

const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6', back: 'M20 12H5m6-6-6 6 6 6',
  bag: 'M5 8h14l1 12H4L5 8Zm4 1V7a3 3 0 0 1 6 0v2',
  tag: 'M3 4h8l9 9-7 7-10-9V4Zm5 4h.01',
  card: 'M3 5h18v14H3zM3 10h18M6 15h5',
  collect: 'M12 3h4v7h-4zM3 13h4l2 2h6a2 2 0 0 1 2 2l3-3a2 2 0 0 1 2 2l-8 5H7l-4-2v-6Z',
  user: 'M5 20v-1a7 7 0 1 1 14 0v1M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  globe: 'M12 2C6 2 5 22 12 22S18 2 12 2ZM2 12h20',
  help: 'M9 8a3 3 0 1 1 3 3v2m0 3h.01',
  compass: 'm15 9-2 4-4 2 2-4 4-2Z',
  calendar: 'M3 5h18v15H3zM3 10h18M8 3v4m8-4v4',
  note: 'M5 3h10l4 4v14H5zM8 11h8m-8 4h8',
  sun: 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  water: 'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13Z',
  box: 'm3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10',
};
export type IconName = keyof typeof paths;
const circled: IconName[] = ['globe', 'help', 'compass', 'sun'];

export function Icon({ name, color = palette.green, size = 20 }: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={paths[name]} stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {circled.includes(name) ? <Circle cx="12" cy="12" r={name === 'sun' ? 4 : 10} stroke={color} strokeWidth={1.7} fill="none" /> : null}
    </Svg>
  );
}

export function openMini(screen: MiniRoute) {
  router.push({ pathname: '/mini/[screen]', params: { screen } });
}

export function backToMini() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function MiniFrame({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const { language } = useMiniTest();
  const words = copy[language];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="SecurePay Mini home" onPress={() => router.dismissTo('/')} style={styles.brand}>
          <Image source={require('../../assets/mini/securepay-mark-green.png')} style={styles.mark} accessible={false} />
          <View style={styles.brandWords}>
            <Text style={styles.wordmark}>SecurePay <Text style={styles.mini}>mini</Text></Text>
            <Text style={styles.trust}>{words.trust}</Text>
          </View>
        </Pressable>
        <View style={styles.tools}>
          <Pressable accessibilityRole="button" accessibilityLabel={words.language} onPress={() => openMini('language')} style={styles.tool}>
            <Icon name="globe" color="#fff" size={17} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={words.account} onPress={() => openMini('account')} style={styles.tool}>
            <Icon name="user" color="#fff" size={19} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="KS001 help" onPress={() => openMini('help')} style={styles.tool}>
            <Icon name="help" color="#fff" size={19} />
          </Pressable>
        </View>
      </View>
      <SafeAreaView edges={['bottom']} style={styles.paper}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.boundary}>{testBoundary}</Text>
          {home ? null : (
            <Pressable accessibilityRole="button" onPress={backToMini} style={styles.back}>
              <Icon name="back" size={17} />
              <Text style={styles.actionText}>{words.back}</Text>
            </Pressable>
          )}
          {children}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

export function MiniTitle({ title, description, editorial = false }: {
  title: string;
  description?: string;
  editorial?: boolean;
}) {
  return (
    <View style={styles.titleGroup}>
      <Text accessibilityRole="header" style={[styles.title, editorial && styles.editorial]}>{title}</Text>
      {description ? <Text style={styles.lead}>{description}</Text> : null}
    </View>
  );
}

export function Choice({ title, detail, icon, onPress, selected, testID }: {
  title: string;
  detail?: string;
  icon: IconName;
  onPress: () => void;
  selected?: boolean;
  testID?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={detail}
      accessibilityState={{ selected }} onPress={onPress} testID={testID} style={[styles.row, selected && styles.selected]}>
      <View style={styles.iconBox}><Icon name={icon} /></View>
      <View style={styles.flex}>
        <Text style={styles.actionText}>{title}</Text>
        {detail ? <Text style={styles.small}>{detail}</Text> : null}
      </View>
      <Icon name="arrow" size={17} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  safe: { backgroundColor: palette.green, flex: 1 },
  paper: { backgroundColor: palette.paper, flex: 1 },
  header: { backgroundColor: palette.green, minHeight: 61, paddingHorizontal: 15, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minHeight: 44 },
  brandWords: { flex: 1 },
  mark: { width: 34, height: 34, borderRadius: 12, backgroundColor: 'white' },
  wordmark: { color: 'white', fontWeight: '700', fontSize: 15 },
  mini: { color: '#F2D9B3' },
  trust: { color: '#DAEBDE', fontSize: 10, marginTop: 2 },
  tools: { flexDirection: 'row' },
  tool: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { alignSelf: 'center', width: '100%', maxWidth: 680, paddingHorizontal: 18, paddingBottom: 28, gap: 13 },
  boundary: { color: '#664819', backgroundColor: '#F6EDD9', marginTop: 10, fontSize: 11, fontWeight: '600', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', minHeight: 44 },
  titleGroup: { gap: 6 },
  title: { color: palette.text, fontSize: 25, lineHeight: 31, fontWeight: '700', letterSpacing: -0.5 },
  editorial: { fontFamily: 'serif', fontSize: 31, lineHeight: 37, fontWeight: '500' },
  lead: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  small: { color: palette.muted, fontSize: 12, lineHeight: 17 },
  label: { color: palette.text, fontSize: 12, fontWeight: '700' },
  eyebrow: { color: palette.green, fontWeight: '700', fontSize: 11, letterSpacing: 0.7 },
  actionText: { color: palette.text, fontSize: 14, fontWeight: '700' },
  iconBox: { width: 39, height: 39, borderRadius: 12, backgroundColor: palette.pale, alignItems: 'center', justifyContent: 'center' },
  row: { backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1, padding: 12, minHeight: 58, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  selected: { backgroundColor: palette.pale, borderColor: palette.green },
  flex: { flex: 1 },
  card: { backgroundColor: palette.pale, borderColor: palette.border, padding: 12, borderRadius: 13, gap: 7 },
  notice: { backgroundColor: '#FAF4E4', borderColor: '#E8D2A1', borderWidth: 1, borderRadius: 11, padding: 11, gap: 4 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  pill: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 24, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.pale },
});
