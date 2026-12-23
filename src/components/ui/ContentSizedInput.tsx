import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextInputProps, type TextStyle, type StyleProp } from 'react-native';

/** Measure real wrapped text on web; native content-size events handle keyboard/font scaling. */
export function ContentSizedInput({ value = '', placeholder, style, minHeight = 66, ...props }:
  Omit<TextInputProps, 'multiline'> & { minHeight?: number; style?: StyleProp<TextStyle> }) {
  const [height, setHeight] = useState(minHeight);
  const measured = Math.max(minHeight, height);
  return (
    <View style={styles.wrapper}>
      <Text pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[style, styles.measure]} onLayout={({ nativeEvent: { layout } }) => {
          if (Platform.OS === 'web') setHeight(layout.height);
        }}>{`${value || placeholder || ' '}\u200b`}</Text>
      <TextInput {...props} value={value} placeholder={placeholder} multiline scrollEnabled={false}
        underlineColorAndroid="transparent" textAlignVertical="top"
        onContentSizeChange={({ nativeEvent: { contentSize } }) => {
          if (Platform.OS !== 'web') setHeight(contentSize.height);
        }} style={[style, { minHeight, height: measured }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative', minWidth: 0, alignSelf: 'stretch' },
  measure: { position: 'absolute', left: 0, right: 0, opacity: 0 },
});
