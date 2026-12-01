import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { AppCard } from '../components/AppCard';
import { copy } from './copy';
import { Choice, Icon, MiniFrame, MiniTitle, openMini, palette, styles } from './MiniFrame';
import { useMiniTest } from './MiniTestProvider';

const cards = [
  ['buy', 'bag', 'buyHint'], ['sell', 'tag', 'sellHint'],
  ['pay', 'card', 'payHint'], ['collect', 'collect', 'collectHint'],
] as const;

export function MiniHome() {
  const { state, language, dispatch } = useMiniTest();
  const { width, fontScale } = useWindowDimensions();
  const words = copy[language];
  const wideCards = width >= 310 && fontScale <= 1.3;

  return (
    <MiniFrame home>
      <Text style={styles.eyebrow}>KS001  ·  Agreement Commerce</Text>
      <MiniTitle title={words.hello} description={words.intro} />
      <Text style={styles.label}>{words.optional}</Text>
      <View style={home.composer}>
        <TextInput style={home.input} value={state.opening} onChangeText={(opening) => dispatch({ type: 'opening', opening })}
          multiline autoComplete="off" autoCorrect={false} maxLength={400} placeholder={words.hint}
          placeholderTextColor={palette.muted} accessibilityLabel={words.optional} />
        <Pressable onPress={() => openMini('choose')} disabled={!state.opening.trim()} accessibilityRole="button"
          accessibilityLabel="Continue" accessibilityState={{ disabled: !state.opening.trim() }}
          style={[home.submit, !state.opening.trim() && home.disabled]}>
          <Icon name="arrow" color="white" />
        </Pressable>
      </View>
      <Text style={styles.small}>{words.choose}</Text>
      <View style={home.cards}>
        {cards.map(([route, icon, hint], index) => (
          <Pressable key={route} testID={`mini-home-${route}`} accessibilityRole="button"
            accessibilityLabel={words[route]} accessibilityHint={words[hint]}
            onPress={() => openMini(route)} style={[home.option, wideCards ? home.half : home.full, index % 2 === 1 && home.warm]}>
            <View style={home.optionIcons}>
              <View style={styles.iconBox}><Icon name={icon} /></View>
              <Icon name="arrow" size={16} />
            </View>
            <Text style={styles.actionText}>{words[route]}</Text>
            <Text style={styles.small}>{words[hint]}</Text>
          </Pressable>
        ))}
      </View>
      <AppCard style={styles.card}>
        <Text style={styles.label}>{words.curious}</Text>
        <Text style={styles.small}>{words.exploreHint}</Text>
        <Pressable onPress={() => openMini('explore')} accessibilityRole="button" style={home.explore}>
          <Icon name="compass" size={17} />
          <Text style={styles.actionText}>{words.explore}</Text>
        </Pressable>
      </AppCard>
      <Choice title={words.account} detail="Sign-in and KSNumber information" icon="user" onPress={() => openMini('account')} />
      <Choice title={words.helping} icon="help" onPress={() => openMini('help')} />
      {state.basket.length ? (
        <Choice title="Basket" detail={`${state.basket.length} fictional selections on this device`} icon="bag" onPress={() => openMini('basket')} />
      ) : null}
    </MiniFrame>
  );
}

export function JourneyChoices() {
  const { language } = useMiniTest();
  const words = copy[language];
  return (
    <>
      <MiniTitle title="What would you like to do with this?" description="Choose a starting point for your fictional example." />
      {cards.map(([route, icon, hint]) => (
        <Choice key={route} title={words[route]} detail={words[hint]} icon={icon} onPress={() => openMini(route)} />
      ))}
    </>
  );
}

const home = StyleSheet.create({
  composer: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 15, minHeight: 88, flexDirection: 'row', alignItems: 'flex-end', padding: 7 },
  input: { flex: 1, minHeight: 71, color: palette.text, fontSize: 15, padding: 7, textAlignVertical: 'top' },
  submit: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.green },
  disabled: { opacity: 0.55 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '2%', rowGap: 7 },
  option: { borderWidth: 1, borderColor: palette.border, borderRadius: 13, backgroundColor: '#F7FAF5', padding: 10, gap: 4, minHeight: 99 },
  half: { width: '49%' },
  full: { width: '100%' },
  warm: { backgroundColor: palette.cream },
  optionIcons: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 2 },
  explore: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
});
