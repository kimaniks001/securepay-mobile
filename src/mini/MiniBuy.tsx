import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { Input } from '../components/Input';
import { Choice, Icon, MiniTitle, openMini, palette, styles } from './MiniFrame';
import { useMiniTest } from './MiniTestProvider';
import { basketDisclosure, selectSampleOffers, storeOffers, type SampleOffer } from './testProfile';

const filters = ['All', 'Goods', 'Services'] as const;

export function MiniBuy() {
  const { state, dispatch } = useMiniTest();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('All');
  const [selected, setSelected] = useState<SampleOffer | null>(null);

  if (selected) {
    const inBasket = state.basket.includes(selected.id);
    return (
      <>
        <Text style={styles.eyebrow}>FICTIONAL STORE · {selected.seller}</Text>
        <MiniTitle title={selected.name} description={selected.place} />
        <View style={styles.notice}>
          <Text style={styles.actionText}>{selected.price}</Text>
          <Text style={styles.small}>{basketDisclosure}</Text>
        </View>
        <AppButton label={inBasket ? 'Remove from Basket' : 'Add to Basket'} onPress={() => dispatch({ type: 'toggle-sample', id: selected.id })} />
        <AppButton label="View Basket" variant="secondary" onPress={() => openMini('basket')} />
        <AppButton label="Continue browsing" variant="ghost" onPress={() => setSelected(null)} />
      </>
    );
  }
  const matches = selectSampleOffers(filter, search);

  return (
    <>
      <View style={buy.header}>
        <Text style={styles.eyebrow}>DISCOVER · THE SAMPLE MARKETPLACE</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Basket" onPress={() => openMini('basket')} style={styles.iconBox}>
          <Icon name="bag" />
        </Pressable>
      </View>
      <MiniTitle title="Find something lovely. Find someone good." description="Browse goods and services from independent Stores. Choose what you want first." />
      <Text style={[styles.small, styles.notice]}>Fictional Stores and prices only · No real stock or payment</Text>
      <Input label="Find goods or services" accessibilityLabel="Find goods or services" value={search}
        onChangeText={setSearch} placeholder="Try a pump, solar light or a service" maxLength={100} autoComplete="off" />
      <View style={styles.pills}>
        {filters.map((entry) => (
          <Pressable accessibilityRole="button" accessibilityState={{ selected: filter === entry }} key={entry}
            onPress={() => setFilter(entry)} style={[styles.pill, filter === entry && styles.selected]}>
            <Text style={styles.actionText}>{entry}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.label}>Stores to explore</Text>
      {matches.length === 0 ? <Text style={styles.small}>No fictional offers match this search.</Text> : null}
      {matches.map((offer) => (
        <Pressable key={offer.id} accessibilityRole="button" accessibilityLabel={`Explore ${offer.seller}`}
          onPress={() => setSelected(offer)} style={buy.store}>
          <View style={[buy.art, { backgroundColor: offer.color }]}><Icon name={offer.art} size={35} /></View>
          <View style={buy.storeText}>
            <Text style={styles.small}>{offer.place}</Text>
            <Text style={styles.actionText}>{offer.seller}</Text>
            <Text style={styles.small}>{offer.name}</Text>
            <Text style={styles.label}>Explore Store →</Text>
          </View>
        </Pressable>
      ))}
    </>
  );
}

export function MiniBasket() {
  const { state, dispatch } = useMiniTest();
  return (
    <>
      <MiniTitle title="Basket" description="Keep fictional commercial possibilities together for review." />
      <Text style={[styles.small, styles.notice]}>{basketDisclosure}</Text>
      {state.basket.length === 0 ? <Text style={styles.small}>Your fictional Basket is empty.</Text> : null}
      {storeOffers.filter((offer) => state.basket.includes(offer.id)).map((offer) => (
        <View key={offer.id} style={styles.card}>
          <Text style={styles.actionText}>{offer.name}</Text>
          <Text style={styles.small}>{offer.seller} · {offer.price}</Text>
          <AppButton label={`Remove ${offer.name}`} variant="secondary" onPress={() => dispatch({ type: 'toggle-sample', id: offer.id })} />
        </View>
      ))}
      <Choice title="Ask KS001 about this Basket" detail="Review questions you might ask each merchant" icon="help" onPress={() => openMini('help')} />
      <Text style={styles.small}>Cross-product continuity will require your authorised SecurePay identity and the same permitted Basket record.</Text>
    </>
  );
}

const buy = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  store: { flexDirection: 'row', borderRadius: 15, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.white, overflow: 'hidden', minHeight: 103 },
  art: { width: '28%', justifyContent: 'center', alignItems: 'center' },
  storeText: { flex: 1, justifyContent: 'center', gap: 6, padding: 10 },
});
