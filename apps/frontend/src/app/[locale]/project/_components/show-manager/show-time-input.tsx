'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { TextInput } from '@mantine/core';
import { useState, type KeyboardEvent } from 'react';
import { formatShowTimeMs, parseShowTimeMs, SHOW_MAX_MS } from './show-document';

type ShowTimeInputProperties = {
  label: string;
  valueMs: number;
  onCommit: (ms: number) => void;
};

/** An `m:ss.mmm` field that shows `valueMs` until the user types, and commits on Enter or blur. */
export default function ShowTimeInput({ label, valueMs, onCommit }: ShowTimeInputProperties) {
  const { t } = useTranslation();
  const [text, setText] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  const commit = () => {
    if (text === null) return;
    const ms = parseShowTimeMs(text);
    if (ms === null) {
      setInvalid(true);
      return;
    }
    onCommit(Math.min(ms, SHOW_MAX_MS));
    setText(null);
  };

  const reset = () => {
    setText(null);
    setInvalid(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') commit();
    if (event.key === 'Escape') reset();
  };

  return (
    <TextInput
      w={110}
      styles={{ input: { fontFamily: 'var(--mantine-font-family-monospace)' } }}
      label={label}
      value={text ?? formatShowTimeMs(valueMs)}
      error={invalid ? t({ id: 'ShowManager.invalidTime', defaultMessage: 'Use m:ss.mmm, e.g. 0:11.586' }) : null}
      errorProps={{ role: 'alert' }}
      onChange={event => {
        setText(event.currentTarget.value);
        setInvalid(false);
      }}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  );
}
