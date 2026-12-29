// The ready-made routines a new one can start from.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { daysText, TEMPLATES, timesText, type RoutineDraft } from '@/lib/rules/routines';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** One button for each template. It fills in the page, and everything can still be changed. */
export function TemplateButtons({ onChoose }: { onChoose: (template: RoutineDraft) => void }) {
  const colors = useThemeColors();
  return (
    <View style={styles.list}>
      {TEMPLATES.map((template) => (
        <Pressable
          accessibilityLabel={`${template.name}, ${timesText(template)}, ${daysText(template.days)}`}
          accessibilityRole="button"
          key={template.name}
          onPress={() => onChoose(template)}
          style={({ pressed }) => [
            styles.template,
            { backgroundColor: colors.card, borderColor: colors.border },
            pressed ? styles.pressed : null,
          ]}
        >
          <AppText style={styles.name}>{template.name}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  template: {
    minHeight: TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.button,
    borderWidth: 1,
  },
  pressed: { transform: [{ scale: 0.97 }] },
  name: { fontWeight: '600' },
});
