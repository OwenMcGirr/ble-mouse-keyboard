import React from 'react';
import { Pressable, PressableProps, Text, StyleSheet } from 'react-native';

export function Button({
  label,
  active,
  arrow,
  ...props
}: PressableProps & { label: string; active?: boolean; arrow?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled: !!props.disabled }}
      {...props}
      style={({ pressed }) => [
        styles.key,
        arrow && { minHeight: 78 },
        active && { backgroundColor: '#70ead0' },
        pressed && { backgroundColor: '#ffdf9a' },
        props.disabled && { opacity: 0.55 },
      ]}
    >
      {({ pressed }) => (
        <Text
          style={[
            styles.label,
            arrow && { fontSize: 32 },
            (active || pressed) && { color: '#09282a' },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  key: {
    flexGrow: 1,
    flexBasis: 0,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#394965',
    backgroundColor: '#1e2b40',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  title: { fontSize: 24, fontWeight: '700', color: 'white' },
  hint: { fontSize: 16, color: '#c0d2eb', lineHeight: 23 },
});
