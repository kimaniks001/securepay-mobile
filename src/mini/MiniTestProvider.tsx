import { createContext, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';

import { getMiniTestLanguage, saveMiniTestLanguage } from '../services/secureStorage';
import { initialTestState, isMiniLanguage, reduceTestState, type MiniLanguage } from './testProfile';

const MiniTestContext = createContext<{
  state: typeof initialTestState;
  dispatch: React.Dispatch<Parameters<typeof reduceTestState>[1]>;
  language: MiniLanguage;
  chooseLanguage: (value: MiniLanguage) => void;
  preferenceUnavailable: boolean;
} | null>(null);

export function MiniTestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduceTestState, initialTestState);
  const [language, setLanguage] = useState<MiniLanguage>('en');
  const [preferenceUnavailable, setPreferenceUnavailable] = useState(false);
  const userChose = useRef(false);
  const pendingWrite = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    void getMiniTestLanguage().then((stored) => {
      if (active && !userChose.current && isMiniLanguage(stored)) setLanguage(stored);
    }, () => {
      if (active) setPreferenceUnavailable(true);
    });
    return () => { active = false; };
  }, []);

  function chooseLanguage(value: MiniLanguage) {
    userChose.current = true;
    setLanguage(value);
    pendingWrite.current = pendingWrite.current.then(async () => {
      try {
        await saveMiniTestLanguage(value);
        setPreferenceUnavailable(false);
      } catch {
        setPreferenceUnavailable(true);
      }
    });
  }

  return (
    <MiniTestContext.Provider value={{ state, dispatch, language, chooseLanguage, preferenceUnavailable }}>
      {children}
    </MiniTestContext.Provider>
  );
}

export function useMiniTest() {
  const context = useContext(MiniTestContext);
  if (!context) throw new Error('MiniTestProvider is required');
  return context;
}
