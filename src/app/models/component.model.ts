/**
 * Component Model Definitions
 * Defines the structure for all draggable/configurable components in the platform
 */

export type ComponentType =
  // Layout components
  | 'container'
  | 'row'
  | 'column'
  | 'card'
  | 'tabs'
  | 'tab-panel'
  | 'accordion'
  | 'panel'
  | 'divider'
  | 'spacer'
  | 'modal'
  // Input components
  | 'input'
  | 'number'
  | 'email'
  | 'password'
  | 'textarea'
  | 'rich-text'
  // Selection components
  | 'dropdown'
  | 'multi-select'
  | 'checkbox'
  | 'radio'
  | 'toggle'
  | 'chips'
  // Date/Time components
  | 'date-picker'
  | 'time-picker'
  | 'datetime-picker'
  | 'calendar'
  // Data components
  | 'table'
  | 'tree-table'
  | 'data-view'
  | 'paginator'
  // Action components
  | 'button'
  | 'split-button'
  | 'menu-button'
  | 'link'
  // Display components
  | 'label'
  | 'badge'
  | 'tag'
  | 'avatar'
  | 'image'
  | 'icon'
  // Feedback components
  | 'toast'
  | 'dialog'
  | 'confirm-dialog'
  | 'tooltip'
  // Chart components
  | 'chart-bar'
  | 'chart-line'
  | 'chart-pie'
  | 'chart-doughnut'
  // Advanced components
  | 'file-upload'
  | 'signature-pad'
  | 'qr-code'
  | 'stat-card'
  | 'form';

export type ComponentCategory =
  | 'layout'
  | 'input'
  | 'selection'
  | 'datetime'
  | 'data'
  | 'action'
  | 'display'
  | 'feedback'
  | 'charts'
  | 'advanced';

export interface ComponentStyles {
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  margin?: string;
  padding?: string;
  backgroundColor?: string;
  color?: string;
  borderRadius?: string;
  border?: string;
  boxShadow?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  display?: string;
  flexDirection?: 'row' | 'column';
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  customClass?: string;
  customStyles?: Record<string, string>;
}

export interface DataBinding {
  id: string;
  sourceType: 'field' | 'lookup' | 'expression' | 'static' | 'param';
  sourcePath: string;
  targetProperty: string;
  transform?: string;
  defaultValue?: unknown;
}

export interface ValidationRule {
  type:
    | 'required'
    | 'minLength'
    | 'maxLength'
    | 'min'
    | 'max'
    | 'pattern'
    | 'email'
    | 'custom';
  value?: unknown;
  message: string;
  customValidator?: string;
}

export interface VisibilityRule {
  type: 'always' | 'never' | 'conditional' | 'permission';
  condition?: string;
  permissions?: string[];
  operator?: 'and' | 'or';
}

export interface EventHandler {
  event: string;
  actionType:
    | 'navigate'
    | 'submit'
    | 'api-call'
    | 'set-value'
    | 'show-dialog'
    | 'close-dialog'
    | 'refresh'
    | 'custom';
  config: Record<string, unknown>;
}

export interface ComponentNode {
  id: string;
  type: ComponentType;
  name: string;
  props: Record<string, unknown>;
  bindings: DataBinding[];
  validations: ValidationRule[];
  visibility: VisibilityRule;
  styles: ComponentStyles;
  events: EventHandler[];
  children?: ComponentNode[];
  parentId?: string;
}

export interface ComponentDefinition {
  type: ComponentType;
  category: ComponentCategory;
  label: string;
  icon: string;
  description: string;
  defaultProps: Record<string, unknown>;
  defaultStyles: ComponentStyles;
  propDefinitions: PropDefinition[];
  allowChildren: boolean;
  maxChildren?: number;
  acceptsChildTypes?: ComponentType[];
  isContainer: boolean;
}

export interface PropDefinition {
  name: string;
  label: string;
  type:
    | 'string'
    | 'number'
    | 'boolean'
    | 'select'
    | 'multi-select'
    | 'color'
    | 'icon'
    | 'json'
    | 'expression'
    | 'data-source';
  defaultValue?: unknown;
  options?: { label: string; value: unknown }[];
  required?: boolean;
  group?: string;
  description?: string;
  placeholder?: string;
  bindable?: boolean;
}

export interface DropZone {
  id: string;
  componentId: string;
  position: 'before' | 'after' | 'inside';
  accepts: ComponentType[];
}
