'use client';

import { MultiSelect, type MultiSelectProps } from '@mantine/core';
import { useRef } from 'react';

/** Same limit as the backend's `functionPublicIds` inputs. */
const MAX_FUNCTIONS = 32;

type FunctionListSelectProperties = Pick<MultiSelectProps, 'flex' | 'label'> & {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (functionPublicIds: string[]) => void;
};

/** Searchable list of the functions a button, an audio triggers control or a show starts. */
const FunctionListSelect = ({ options, ...properties }: FunctionListSelectProperties) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <MultiSelect
      {...properties}
      data={options}
      maxValues={MAX_FUNCTIONS}
      ref={inputRef}
      onRemove={() => {
        // A pill's cross takes no focus; without it, the next Delete would remove the selected control or clip.
        inputRef.current?.focus();
      }}
      searchable
    />
  );
};

export default FunctionListSelect;
