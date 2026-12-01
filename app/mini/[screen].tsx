import { Redirect, useLocalSearchParams, usePathname } from 'expo-router';

import { MiniJourneyPage } from '../../src/mini/MiniJourneyPage';
import { isMiniRoute, isMiniTestPath } from '../../src/mini/testProfile';

export default function MiniScreen() {
  const { screen } = useLocalSearchParams<{ screen: string }>();
  const path = usePathname();
  if (!isMiniTestPath(path) || typeof screen !== "string" || !isMiniRoute(screen)) return <Redirect href="/" />;
  return <MiniJourneyPage screen={screen} />;
}
