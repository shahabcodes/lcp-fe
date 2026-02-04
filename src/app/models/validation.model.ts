/**
 * Validation Model Definitions
 * Defines form validation structures and rules
 */

export type ValidationType =
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'min'
  | 'max'
  | 'pattern'
  | 'email'
  | 'url'
  | 'date'
  | 'dateRange'
  | 'numeric'
  | 'integer'
  | 'decimal'
  | 'phone'
  | 'creditCard'
  | 'custom'
  | 'async'
  | 'compare'
  | 'unique';

export interface ValidationConfig {
  type: ValidationType;
  value?: unknown;
  message: string;
  params?: Record<string, unknown>;
  severity?: 'error' | 'warning' | 'info';
  condition?: string;
  asyncValidator?: AsyncValidatorConfig;
}

export interface AsyncValidatorConfig {
  endpoint: string;
  method: 'GET' | 'POST';
  debounceMs: number;
  paramName: string;
  responseField?: string;
  cacheResults?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  type: ValidationType;
  message: string;
  value?: unknown;
}

export interface ValidationWarning {
  field: string;
  type: ValidationType;
  message: string;
  value?: unknown;
}

export interface FieldValidationState {
  field: string;
  touched: boolean;
  dirty: boolean;
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  validating: boolean;
}

export interface FormValidationState {
  valid: boolean;
  touched: boolean;
  dirty: boolean;
  submitting: boolean;
  submitted: boolean;
  fields: Record<string, FieldValidationState>;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationSchema {
  [fieldName: string]: ValidationConfig[];
}

export interface CustomValidator {
  name: string;
  validate: (value: unknown, params?: Record<string, unknown>) => boolean;
  message: string | ((params?: Record<string, unknown>) => string);
}

export interface ValidationMessages {
  required: string;
  minLength: string;
  maxLength: string;
  min: string;
  max: string;
  pattern: string;
  email: string;
  url: string;
  date: string;
  dateRange: string;
  numeric: string;
  integer: string;
  decimal: string;
  phone: string;
  creditCard: string;
  compare: string;
  unique: string;
  [key: string]: string;
}

export const DEFAULT_VALIDATION_MESSAGES: ValidationMessages = {
  required: 'This field is required',
  minLength: 'Minimum length is {minLength} characters',
  maxLength: 'Maximum length is {maxLength} characters',
  min: 'Minimum value is {min}',
  max: 'Maximum value is {max}',
  pattern: 'Invalid format',
  email: 'Invalid email address',
  url: 'Invalid URL',
  date: 'Invalid date',
  dateRange: 'Date must be between {minDate} and {maxDate}',
  numeric: 'Must be a number',
  integer: 'Must be an integer',
  decimal: 'Must be a decimal number with up to {decimals} decimal places',
  phone: 'Invalid phone number',
  creditCard: 'Invalid credit card number',
  compare: 'Values do not match',
  unique: 'This value already exists',
};

export interface FormFieldConfig {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  defaultValue?: unknown;
  validations: ValidationConfig[];
  options?: FieldOption[];
  lookupConfig?: FieldLookupConfig;
  dependsOn?: FieldDependency[];
  visible?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  help?: string;
  tooltip?: string;
  prefix?: string;
  suffix?: string;
  mask?: string;
  autocomplete?: string;
  tabIndex?: number;
  grid?: FieldGridConfig;
}

export type FormFieldType =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'tel'
  | 'url'
  | 'textarea'
  | 'richtext'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'toggle'
  | 'date'
  | 'time'
  | 'datetime'
  | 'file'
  | 'image'
  | 'color'
  | 'range'
  | 'rating'
  | 'chips'
  | 'autocomplete'
  | 'hidden';

export interface FieldOption {
  label: string;
  value: unknown;
  disabled?: boolean;
  icon?: string;
  description?: string;
}

export interface FieldLookupConfig {
  dataSourceId: string;
  valueField: string;
  labelField: string;
  searchable?: boolean;
  minSearchLength?: number;
  lazy?: boolean;
  grouped?: boolean;
  groupField?: string;
}

export interface FieldDependency {
  field: string;
  type: 'visibility' | 'value' | 'options' | 'validation';
  condition: string;
  action?: unknown;
}

export interface FieldGridConfig {
  col: number;
  row?: number;
  colSpan?: number;
  rowSpan?: number;
}

export interface FormConfig {
  id: string;
  name: string;
  fields: FormFieldConfig[];
  layout: FormLayoutConfig;
  validations: ValidationConfig[];
  submitAction?: FormSubmitAction;
  resetOnSubmit?: boolean;
  confirmBeforeSubmit?: boolean;
  confirmMessage?: string;
}

export interface FormLayoutConfig {
  type: 'vertical' | 'horizontal' | 'grid' | 'inline';
  columns?: number;
  labelWidth?: string;
  fieldWidth?: string;
  gap?: string;
  responsive?: boolean;
}

export interface FormSubmitAction {
  type: 'api' | 'stored-proc' | 'custom';
  config: Record<string, unknown>;
  successMessage?: string;
  errorMessage?: string;
  redirectOnSuccess?: string;
  refreshOnSuccess?: boolean;
}
