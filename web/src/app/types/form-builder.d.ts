import type React from 'react';
import type { FieldConfig } from '@conform-to/react';

export type FieldType = 'text' | 'email' | 'password' | 'select';

export interface FormFieldConfig extends FieldConfig {
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  readOnly?: boolean;
  disabled?: boolean;
}

export type { FieldMetadata } from '@conform-to/react';
