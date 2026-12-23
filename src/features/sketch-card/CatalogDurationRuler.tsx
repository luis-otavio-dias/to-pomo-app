import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DurationRulerSection } from '@/features/tasks/DurationRulerSection';

/** Only the contents of Figma 143:1636; no creation-screen composition. */
export function CatalogDurationRuler() {
  const [minutes, setMinutes] = useState(25);
  return (
    <View style={styles.container}>
      <DurationRulerSection testID="catalog-duration" value={minutes} onChange={setMinutes} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 306, alignSelf: 'center' },
});
