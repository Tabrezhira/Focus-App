// The three small windows of the Routines page: a new routine, its name, and changes that aren't saved.
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Sheet } from '@/components/sheet';
import {
  DEFAULT_NAME,
  daysText,
  LONGEST_NAME,
  TEMPLATES,
  timesText,
  type RoutineDraft,
} from '@/lib/rules/routines';
import { fonts, radius, textSizes } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** What an empty routine starts with. */
const BLANK: RoutineDraft = { name: '', days: [1, 2, 3, 4, 5], start: '20:00', end: '21:30' };

interface NewSheetProps {
  onChoose: (draft: RoutineDraft) => void;
  onClose: () => void;
}

/** An empty routine or a template. Everything can still be changed before saving. */
export function NewSheet({ onChoose, onClose }: NewSheetProps) {
  const colors = useThemeColors();
  const choice = (title: string, detail: string, draft: RoutineDraft) => (
    <Pressable
      accessibilityLabel={`${title}, ${detail}`}
      accessibilityRole="button"
      key={title}
      onPress={() => onChoose(draft)}
      style={({ pressed }) => [
        styles.choice,
        { backgroundColor: colors.card },
        pressed ? styles.pressed : null,
      ]}
    >
      <AppText variant="strong">{title}</AppText>
      <AppText muted>{detail}</AppText>
    </Pressable>
  );
  return (
    <Sheet onClose={onClose} title="New routine" visible>
      {TEMPLATES.map((one) => choice(one.name, `${timesText(one)}, ${daysText(one.days)}`, one))}
      {choice('Empty routine', 'Choose everything yourself', BLANK)}
    </Sheet>
  );
}

interface NameSheetProps {
  name: string;
  onRename: (name: string) => void;
  /** Left out for a routine that isn't saved yet. */
  onDelete?: () => void;
  onClose: () => void;
}

/** Changes the name, or deletes the routine after asking. */
export function NameSheet({ name, onRename, onDelete, onClose }: NameSheetProps) {
  const colors = useThemeColors();
  const [text, setText] = useState(name);
  const [isAsking, setIsAsking] = useState(false);
  if (isAsking && onDelete) {
    return (
      <Sheet onClose={onClose} title="Delete this routine?" visible>
        <AppText>{`${name} will not lock your phone again. Its past sessions stay.`}</AppText>
        <Button kind="dark" label="Delete" onPress={onDelete} />
        <Button label="Keep it" onPress={onClose} />
      </Sheet>
    );
  }
  return (
    <Sheet onClose={onClose} title="Name" visible>
      <TextInput
        accessibilityLabel="Name"
        cursorColor={colors.accent}
        maxLength={LONGEST_NAME}
        onChangeText={setText}
        onSubmitEditing={() => onRename(text)}
        placeholder={DEFAULT_NAME}
        placeholderTextColor={colors.textMuted}
        returnKeyType="done"
        style={[
          styles.name,
          { backgroundColor: colors.card, borderColor: colors.textMuted, color: colors.text },
        ]}
        value={text}
      />
      <Button kind="dark" label="Use this name" onPress={() => onRename(text)} />
      {onDelete ? <Button label="Delete routine" onPress={() => setIsAsking(true)} /> : null}
    </Sheet>
  );
}

interface LeaveSheetProps {
  /** Why it can't be saved, or null. */
  problem: string | null;
  onSave: () => void;
  onDrop: () => void;
  onClose: () => void;
}

/** Asked before changes would be lost. Closing it stays on the routine. */
export function LeaveSheet({ problem, onSave, onDrop, onClose }: LeaveSheetProps) {
  return (
    <Sheet onClose={onClose} title="Save your changes?" visible>
      {problem ? <AppText>{`They can’t be saved yet: ${problem}`}</AppText> : null}
      <Button disabled={problem !== null} kind="main" label="Save" onPress={onSave} />
      <Button label="Don’t save" onPress={onDrop} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  choice: { gap: 2, paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.button },
  pressed: { transform: [{ scale: 0.98 }] },
  name: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius.button,
    borderWidth: 1,
    fontFamily: fonts.text,
    fontSize: textSizes.bodyLarge,
  },
});
