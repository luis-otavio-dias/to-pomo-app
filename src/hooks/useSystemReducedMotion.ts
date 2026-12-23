import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useSystemReducedMotion() {
  // Fail quiet until the asynchronous native preference has arrived.
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    const update = (value: boolean) => { if (active) setReduced(value); };
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    void AccessibilityInfo.isReduceMotionEnabled().then(update).catch(() => update(true));
    return () => { active = false; subscription?.remove(); };
  }, []);
  return reduced;
}

