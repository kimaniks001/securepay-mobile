import { router } from 'expo-router';
import { setStringAsync } from 'expo-clipboard';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { MiniBasket, MiniBuy } from './MiniBuy';
import { Choice, MiniFrame, MiniTitle, openMini, styles } from './MiniFrame';
import { JourneyChoices } from './MiniHome';
import { MiniCollect, MiniPay, MiniSell } from './MiniJourneys';
import { useMiniTest } from './MiniTestProvider';
import { publicAiGuide } from './publicAiGuide';
import { fictionalAccounts, languages, type ExampleAccount, type MiniRoute } from './testProfile';

function MiniAccount() {
  const { state, dispatch } = useMiniTest();
  const current = fictionalAccounts.find(({ id }) => id === state.account);
  function chooseAccount(account: ExampleAccount | null) {
    dispatch({ type: 'account', account });
    router.dismissTo('/');
  }

  return (
    <>
      <MiniTitle title="Account" description="Inspect how Mini presents a KSNumber using fictional identities." />
      <View style={styles.notice}>
        <Text style={styles.actionText}>{current ? current.name : 'Signed out'}</Text>
        {current ? <Text style={styles.small}>{current.number} · Fictional identifier</Text> : null}
        <Text style={styles.small}>Sign in and Get free KSNumber require the verified SecurePay connection. This app accepts no passwords or one-time codes.</Text>
      </View>
      {fictionalAccounts.map(({ id, name, number }) => (
        <Choice key={id} title={`Use ${name.toLowerCase()}`} detail={`${number} · No account verification`}
          icon="user" onPress={() => chooseAccount(id)} selected={id === state.account} />
      ))}
      {state.account ? (
        <AppButton label="Sign out of example" variant="secondary" onPress={() => chooseAccount(null)} />
      ) : (
        <AppButton label="Clear fictional session" variant="secondary" onPress={() => chooseAccount(null)} />
      )}
      <Text style={styles.small}>Switching or clearing the example clears its drafts and Basket. The example identity ends when the app closes.</Text>
    </>
  );
}

function MiniLanguage() {
  const { language, chooseLanguage, preferenceUnavailable } = useMiniTest();
  return (
    <>
      <MiniTitle title="Language" description="Choose how Mini greets you and presents its starting points. The example walkthroughs use English." />
      {languages.map(({ code, label }) => (
        <Choice key={code} title={label} icon="globe" selected={language === code} onPress={() => chooseLanguage(code)} />
      ))}
      {preferenceUnavailable ? <Text accessibilityRole="alert" style={styles.small}>This preference could not be saved on this device.</Text> : null}
    </>
  );
}

function MiniExplore() {
  const [status, setStatus] = useState('');
  async function copyGuide() {
    try {
      const copied = await setStringAsync(publicAiGuide);
      setStatus(copied ? 'Public guide copied.' : 'Select the guide text to copy it.');
    } catch {
      setStatus('Select the guide text to copy it.');
    }
  }
  return (
    <>
      <Text style={styles.eyebrow}>EXPLORE WITH YOUR AI</Text>
      <MiniTitle title="Discover where SecurePay fits your life"
        description="Copy the public guide into an AI you already use. It contains product information only." />
      <AppButton label="Copy public guide" onPress={() => { void copyGuide(); }} />
      {status ? <Text accessibilityLiveRegion="polite" style={styles.small}>{status}</Text> : null}
      <Text selectable style={[styles.small, styles.card]}>{publicAiGuide}</Text>
    </>
  );
}

function MiniHelp() {
  const { state } = useMiniTest();
  const [topic, setTopic] = useState('Choose the question that fits.');
  return (
    <>
      <Text style={styles.eyebrow}>KS001 · AGREEMENT COMMERCE</Text>
      <MiniTitle title="What would you like to think through?"
        description="These are prepared questions for your example. Live KS001 and human support need a verified connection." />
      {state.basket.length ? <Text style={[styles.small, styles.card]}>{state.basket.length} fictional Basket selections to consider.</Text> : null}
      <Choice title="What details should I check?" detail="Price, quantity, condition and delivery" icon="note"
        onPress={() => setTopic('Check who will supply each item or service, how much is included and when each item can arrive.')} />
      <Choice title="Who needs to agree?" detail="Keep each person’s rights and decisions separate" icon="user"
        onPress={() => setTopic('Ask each participant to review their exact terms independently. Your notes and Basket selections do not commit anyone.')} />
      <Choice title="What could I ask each merchant?" detail="Compare terms and check how quotations expire" icon="bag"
        onPress={() => setTopic('Ask each merchant to confirm the price, revised terms and stock or capacity before any separate Agreement.')} />
      <Text accessibilityLiveRegion="polite" style={[styles.small, styles.card]}>{topic}</Text>
      <AppButton label="Choose a starting point" variant="secondary" onPress={() => openMini('choose')} />
    </>
  );
}

const screens = {
  choose: JourneyChoices, buy: MiniBuy, sell: MiniSell, pay: MiniPay, collect: MiniCollect,
  basket: MiniBasket, account: MiniAccount, language: MiniLanguage, explore: MiniExplore, help: MiniHelp,
};

export function MiniJourneyPage({ screen }: { screen: MiniRoute }) {
  const Page = screens[screen];
  return <MiniFrame><Page /></MiniFrame>;
}
