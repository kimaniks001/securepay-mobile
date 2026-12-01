import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { Input } from '../components/Input';
import { Choice, MiniTitle, openMini, palette, styles } from './MiniFrame';
import { useMiniTest } from './MiniTestProvider';

function Review({ title, description, onEdit }: { title: string; description: string; onEdit: () => void }) {
  return (
    <>
      <MiniTitle title={title} description={description} />
      <Text style={[styles.small, styles.notice]}>Fictional draft on this screen. No invitation, Agreement acceptance or Money instruction is sent.</Text>
      <AppButton label="Change details" variant="secondary" onPress={onEdit} />
      <Choice title="Ask KS001" detail="Consider what each person still needs to agree" icon="help" onPress={() => openMini('help')} />
    </>
  );
}

export function MiniSell() {
  const { state } = useMiniTest();
  const [item, setItem] = useState(state.opening);
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [priceToAgree, setPriceToAgree] = useState(false);
  const [details, setDetails] = useState(false);
  const [note, setNote] = useState('');
  const [review, setReview] = useState(false);

  if (review) {
    const amount = priceToAgree || !price ? 'Price to agree' : `KSh ${price} per ${unit || 'unit'}`;
    return <Review title="Review your fictional offer" description={`${item.trim()} · ${amount}${quantity ? ` · ${quantity} ${unit || 'units'}` : ''}${note ? `\n${note}` : ''}`} onEdit={() => setReview(false)} />;
  }

  return (
    <>
      <Text style={styles.eyebrow}>SELL SOMETHING · OWNER WALKTHROUGH</Text>
      <Text style={[styles.small, styles.card]}>Acting as yourself · Personal example. Authority is unverified.</Text>
      <MiniTitle title="What are you selling?" description="Tell Mini a little. Add details only when they help you make a better offer." />
      <Input label="Your item or service" accessibilityLabel="Your item or service" value={item}
        onChangeText={setItem} placeholder="e.g. 20 bags of animal feed" multiline maxLength={400} autoComplete="off" />
      <Text style={styles.label}>How would you price it?</Text>
      <View style={styles.pills}>
        {['Set a price', 'Price to agree'].map((label, index) => (
          <Pressable key={label} style={[styles.pill, priceToAgree === Boolean(index) && styles.selected]}
            accessibilityRole="button" accessibilityState={{ selected: priceToAgree === Boolean(index) }}
            onPress={() => setPriceToAgree(Boolean(index))}>
            <Text style={styles.actionText}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {priceToAgree ? null : <Input label="Price in KSh per unit" accessibilityLabel="Price in KSh per unit" value={price}
        placeholder="2,500" onChangeText={setPrice} inputMode="decimal" maxLength={12} autoComplete="off" />}
      <View style={journey.twoColumns}>
        <View style={styles.flex}><Input label="Quantity (optional)" accessibilityLabel="Quantity (optional)" placeholder="20" value={quantity} onChangeText={setQuantity} inputMode="numeric" maxLength={8} /></View>
        <View style={styles.flex}><Input label="Unit (optional)" accessibilityLabel="Unit (optional)" placeholder="each" value={unit} onChangeText={setUnit} maxLength={30} /></View>
      </View>
      <Choice title="Add to or improve your offer" icon="note" onPress={() => setDetails(!details)} />
      {details ? <Input label="Fictional delivery or condition notes" accessibilityLabel="Fictional delivery or condition notes"
        value={note} onChangeText={setNote} multiline maxLength={200} autoComplete="off" /> : null}
      <AppButton label="Review my offer" disabled={!item.trim()} onPress={() => setReview(true)} />
    </>
  );
}

const payments = [
  { name: 'School fees', purpose: 'Fictional school account', amount: 'KSh 20,000', due: true },
  { name: 'Your cooking gas', purpose: 'Fictional LPG shop', amount: 'KSh 3,000', due: false },
  { name: 'Imported materials', purpose: 'Fictional supplier', amount: 'KSh 300,000', due: false },
  { name: 'Kitchen sink repair', purpose: 'Fictional plumber', amount: 'KSh 3,500', due: true },
  { name: 'Electrical repairs', purpose: 'Fictional electrician', amount: 'KSh 4,500', due: true },
];

export function MiniPay() {
  const { state } = useMiniTest();
  const [filter, setFilter] = useState('All');
  const [selection, setSelection] = useState<string | null>(null);
  const [newPay, setNewPay] = useState(false);
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState(state.opening);

  if (selection) return <Review title="Fictional payment review" description={selection} onEdit={() => setSelection(null)} />;

  if (newPay) return (
    <>
      <MiniTitle title="Pay someone new" description="Prepare an example purpose and amount for a fictional recipient." />
      <Text style={[styles.small, styles.notice]}>Recipient: KS-EXAMPLE-B · Fictional identifier</Text>
      <Input label="Amount in KSh" accessibilityLabel="Amount in KSh" inputMode="decimal" maxLength={12} value={amount} onChangeText={setAmount} />
      <Input label="What is the payment for?" accessibilityLabel="What is the payment for?" value={purpose} onChangeText={setPurpose} maxLength={400} multiline autoComplete="off" />
      <AppButton label="Review fictional payment" disabled={!purpose.trim() || !/^\d{1,9}(?:\.\d{1,2})?$/.test(amount) || Number(amount) <= 0}
        onPress={() => setSelection(`KS-EXAMPLE-B · KSh ${amount} · ${purpose.trim()}`)} />
      <AppButton label="Return to examples" variant="ghost" onPress={() => setNewPay(false)} />
    </>
  );

  return (
    <>
      <MiniTitle title="Your payments" description="Take care of what you owe, or pay someone new." editorial />
      <View style={styles.notice}><Text style={styles.actionText}>Example payments only</Text><Text style={styles.small}>Fictional people and amounts. No requests or Money are sent.</Text></View>
      <View style={journey.summary}>
        <Text style={journey.light}>Shown as due in this example</Text>
        <Text style={journey.amount}>KSh 28,000</Text>
        <Text style={journey.light}>3 fictional payments · Others coming up</Text>
      </View>
      <View style={styles.pills}>
        {['All', 'Due in example', 'Coming up'].map((name) => (
          <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: filter === name }}
            style={[styles.pill, filter === name && styles.selected]} onPress={() => setFilter(name)}>
            <Text style={styles.actionText}>{name}</Text>
          </Pressable>
        ))}
      </View>
      {payments.filter((payment) => filter === 'All' || payment.due === (filter === 'Due in example')).map((payment) => (
        <Choice key={payment.name} title={payment.name} detail={`${payment.purpose} · ${payment.amount}`} icon="note"
          onPress={() => setSelection(`${payment.name} · ${payment.amount} · ${payment.purpose}`)} />
      ))}
      <AppButton label="Pay someone new" onPress={() => setNewPay(true)} />
    </>
  );
}

const collectionChoices = [
  { title: 'Buy something together', detail: 'Bring people together for one purchase', icon: 'bag' },
  { title: 'Get paid for something', detail: 'School fees, services or an amount due', icon: 'note' },
  { title: 'Collect regularly', detail: 'Monthly dues, membership or subscriptions', icon: 'calendar' },
  { title: 'Our group or merry-go-round', detail: 'Organise contributions with shared rules', icon: 'collect' },
] as const;

export function MiniCollect() {
  const { state } = useMiniTest();
  const [choice, setChoice] = useState<typeof collectionChoices[number] | null>(null);
  const [purpose, setPurpose] = useState(state.opening);
  const [target, setTarget] = useState('');
  const [review, setReview] = useState(false);

  if (review && choice) return <Review title="Review your collection idea"
    description={`${choice.title} · ${purpose.trim()}${target ? ` · Example target KSh ${target}` : ''}\nDecide who can collect, who can stop it and how unused funds would be handled.`}
    onEdit={() => setReview(false)} />;

  return (
    <>
      <Text style={styles.eyebrow}>START WITH WHAT MATTERS · {choice ? '2 OF 3' : '1 OF 3'}</Text>
      {choice ? (
        <>
          <MiniTitle title={choice.title} description="Start with a purpose that each participant can understand." editorial />
          <Input label="Your fictional purpose" accessibilityLabel="Your fictional purpose" value={purpose} onChangeText={setPurpose}
            placeholder="For example: new school desks" multiline maxLength={400} autoComplete="off" />
          <Input label="Example target in KSh (optional)" accessibilityLabel="Example target in KSh (optional)" inputMode="decimal" value={target} onChangeText={setTarget} maxLength={12} />
          <AppButton label="Review collection idea" disabled={!purpose.trim()} onPress={() => setReview(true)} />
          <AppButton label="Choose another purpose" variant="ghost" onPress={() => setChoice(null)} />
        </>
      ) : (
        <>
          <MiniTitle title="Let's make something happen." description="What are you collecting money for? Choose what feels closest. We'll help you discover the possibilities, one simple decision at a time." editorial />
          {collectionChoices.map((entry) => <Choice key={entry.title} title={entry.title} detail={entry.detail} icon={entry.icon} onPress={() => setChoice(entry)} />)}
        </>
      )}
    </>
  );
}

const journey = StyleSheet.create({
  twoColumns: { flexDirection: 'row', gap: 10 },
  summary: { backgroundColor: palette.green, borderRadius: 15, padding: 16, gap: 6 },
  light: { color: '#E1EEE4', fontSize: 12 },
  amount: { color: 'white', fontWeight: '700', fontSize: 26 },
});
