import { Injectable } from '@angular/core';
import {
  ComponentType,
  ComponentCategory,
  ComponentDefinition,
  PropDefinition,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class ComponentRegistry {
  private readonly components: Map<ComponentType, ComponentDefinition> = new Map();
  private readonly categoryMap: Map<ComponentCategory, ComponentType[]> = new Map();

  constructor() {
    this.registerAllComponents();
    this.buildCategoryMap();
  }

  private registerAllComponents(): void {
    // Layout Components
    this.register({
      type: 'container',
      category: 'layout',
      label: 'Container',
      icon: 'pi pi-box',
      description: 'A flexible container for grouping components',
      defaultProps: {
        direction: 'column',
        gap: '1rem',
        padding: '1rem',
      },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'direction', label: 'Direction', type: 'select', defaultValue: 'column', options: [{ label: 'Column', value: 'column' }, { label: 'Row', value: 'row' }] },
        { name: 'gap', label: 'Gap', type: 'string', defaultValue: '1rem' },
        { name: 'padding', label: 'Padding', type: 'string', defaultValue: '1rem' },
        { name: 'alignItems', label: 'Align Items', type: 'select', options: [{ label: 'Start', value: 'flex-start' }, { label: 'Center', value: 'center' }, { label: 'End', value: 'flex-end' }, { label: 'Stretch', value: 'stretch' }] },
        { name: 'justifyContent', label: 'Justify Content', type: 'select', options: [{ label: 'Start', value: 'flex-start' }, { label: 'Center', value: 'center' }, { label: 'End', value: 'flex-end' }, { label: 'Space Between', value: 'space-between' }] },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'row',
      category: 'layout',
      label: 'Row',
      icon: 'pi pi-arrows-h',
      description: 'Horizontal layout container',
      defaultProps: { gap: '1rem', wrap: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'gap', label: 'Gap', type: 'string', defaultValue: '1rem' },
        { name: 'wrap', label: 'Wrap', type: 'boolean', defaultValue: true },
        { name: 'alignItems', label: 'Align Items', type: 'select', options: [{ label: 'Start', value: 'flex-start' }, { label: 'Center', value: 'center' }, { label: 'End', value: 'flex-end' }, { label: 'Stretch', value: 'stretch' }] },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'column',
      category: 'layout',
      label: 'Column',
      icon: 'pi pi-arrows-v',
      description: 'Vertical layout container',
      defaultProps: { span: 6, gap: '0.5rem' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'span', label: 'Column Span (1-12)', type: 'number', defaultValue: 6 },
        { name: 'gap', label: 'Gap', type: 'string', defaultValue: '0.5rem' },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'card',
      category: 'layout',
      label: 'Card',
      icon: 'pi pi-id-card',
      description: 'Card container with header and content',
      defaultProps: { title: 'Card Title', subTitle: '', showHeader: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'title', label: 'Title', type: 'string', defaultValue: 'Card Title', bindable: true },
        { name: 'subTitle', label: 'Subtitle', type: 'string', bindable: true },
        { name: 'showHeader', label: 'Show Header', type: 'boolean', defaultValue: true },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'tabs',
      category: 'layout',
      label: 'Tabs',
      icon: 'pi pi-folder',
      description: 'Tabbed container for organizing content',
      defaultProps: { activeIndex: 0 },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'activeIndex', label: 'Active Tab Index', type: 'number', defaultValue: 0 },
      ],
      allowChildren: true,
      acceptsChildTypes: ['tab-panel'],
      isContainer: true,
    });

    this.register({
      type: 'tab-panel',
      category: 'layout',
      label: 'Tab Panel',
      icon: 'pi pi-folder-open',
      description: 'Individual tab panel',
      defaultProps: { header: 'Tab', leftIcon: '' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'header', label: 'Tab Header', type: 'string', defaultValue: 'Tab' },
        { name: 'leftIcon', label: 'Icon', type: 'icon' },
        { name: 'disabled', label: 'Disabled', type: 'boolean', defaultValue: false },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'accordion',
      category: 'layout',
      label: 'Accordion',
      icon: 'pi pi-align-justify',
      description: 'Collapsible panels',
      defaultProps: { multiple: false },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'multiple', label: 'Allow Multiple', type: 'boolean', defaultValue: false },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'panel',
      category: 'layout',
      label: 'Panel',
      icon: 'pi pi-window-maximize',
      description: 'Collapsible panel with header',
      defaultProps: { header: 'Panel', toggleable: true, collapsed: false },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'header', label: 'Header', type: 'string', defaultValue: 'Panel', bindable: true },
        { name: 'toggleable', label: 'Toggleable', type: 'boolean', defaultValue: true },
        { name: 'collapsed', label: 'Collapsed', type: 'boolean', defaultValue: false },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'divider',
      category: 'layout',
      label: 'Divider',
      icon: 'pi pi-minus',
      description: 'Visual separator',
      defaultProps: { layout: 'horizontal', type: 'solid' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'layout', label: 'Layout', type: 'select', defaultValue: 'horizontal', options: [{ label: 'Horizontal', value: 'horizontal' }, { label: 'Vertical', value: 'vertical' }] },
        { name: 'type', label: 'Type', type: 'select', defaultValue: 'solid', options: [{ label: 'Solid', value: 'solid' }, { label: 'Dashed', value: 'dashed' }, { label: 'Dotted', value: 'dotted' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'spacer',
      category: 'layout',
      label: 'Spacer',
      icon: 'pi pi-arrows-alt',
      description: 'Empty space for layout',
      defaultProps: { height: '1rem', flex: false },
      defaultStyles: {},
      propDefinitions: [
        { name: 'height', label: 'Height', type: 'string', defaultValue: '1rem' },
        { name: 'flex', label: 'Flexible', type: 'boolean', defaultValue: false },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Input Components
    this.register({
      type: 'input',
      category: 'input',
      label: 'Text Input',
      icon: 'pi pi-pencil',
      description: 'Single line text input',
      defaultProps: { label: 'Label', placeholder: '', type: 'text' },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Label', bindable: true },
        { name: 'placeholder', label: 'Placeholder', type: 'string', bindable: true },
        { name: 'type', label: 'Type', type: 'select', defaultValue: 'text', options: [{ label: 'Text', value: 'text' }, { label: 'Password', value: 'password' }, { label: 'Email', value: 'email' }, { label: 'URL', value: 'url' }] },
        { name: 'required', label: 'Required', type: 'boolean', defaultValue: false },
        { name: 'disabled', label: 'Disabled', type: 'boolean', defaultValue: false },
        { name: 'readonly', label: 'Read Only', type: 'boolean', defaultValue: false },
        { name: 'maxLength', label: 'Max Length', type: 'number' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'number',
      category: 'input',
      label: 'Number Input',
      icon: 'pi pi-sort-numeric-up',
      description: 'Numeric input with optional buttons',
      defaultProps: { label: 'Number', showButtons: false, min: null, max: null },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Number', bindable: true },
        { name: 'showButtons', label: 'Show Buttons', type: 'boolean', defaultValue: false },
        { name: 'min', label: 'Minimum', type: 'number' },
        { name: 'max', label: 'Maximum', type: 'number' },
        { name: 'step', label: 'Step', type: 'number', defaultValue: 1 },
        { name: 'prefix', label: 'Prefix', type: 'string' },
        { name: 'suffix', label: 'Suffix', type: 'string' },
        { name: 'mode', label: 'Mode', type: 'select', defaultValue: 'decimal', options: [{ label: 'Decimal', value: 'decimal' }, { label: 'Currency', value: 'currency' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'textarea',
      category: 'input',
      label: 'Text Area',
      icon: 'pi pi-align-left',
      description: 'Multi-line text input',
      defaultProps: { label: 'Description', rows: 5, autoResize: false },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Description', bindable: true },
        { name: 'placeholder', label: 'Placeholder', type: 'string' },
        { name: 'rows', label: 'Rows', type: 'number', defaultValue: 5 },
        { name: 'autoResize', label: 'Auto Resize', type: 'boolean', defaultValue: false },
        { name: 'maxLength', label: 'Max Length', type: 'number' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Selection Components
    this.register({
      type: 'dropdown',
      category: 'selection',
      label: 'Dropdown',
      icon: 'pi pi-chevron-down',
      description: 'Single selection dropdown',
      defaultProps: { label: 'Select', placeholder: 'Select an option', filter: false },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Select', bindable: true },
        { name: 'placeholder', label: 'Placeholder', type: 'string', defaultValue: 'Select an option' },
        { name: 'options', label: 'Options', type: 'json', description: 'Array of {label, value} objects' },
        { name: 'optionLabel', label: 'Option Label Field', type: 'string', defaultValue: 'label' },
        { name: 'optionValue', label: 'Option Value Field', type: 'string', defaultValue: 'value' },
        { name: 'filter', label: 'Enable Filter', type: 'boolean', defaultValue: false },
        { name: 'showClear', label: 'Show Clear', type: 'boolean', defaultValue: false },
        { name: 'lookupSource', label: 'Lookup Source', type: 'data-source' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'multi-select',
      category: 'selection',
      label: 'Multi Select',
      icon: 'pi pi-list',
      description: 'Multiple selection dropdown',
      defaultProps: { label: 'Select', placeholder: 'Select options', filter: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Select', bindable: true },
        { name: 'placeholder', label: 'Placeholder', type: 'string', defaultValue: 'Select options' },
        { name: 'options', label: 'Options', type: 'json' },
        { name: 'filter', label: 'Enable Filter', type: 'boolean', defaultValue: true },
        { name: 'showClear', label: 'Show Clear', type: 'boolean', defaultValue: false },
        { name: 'maxSelectedLabels', label: 'Max Labels', type: 'number', defaultValue: 3 },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'checkbox',
      category: 'selection',
      label: 'Checkbox',
      icon: 'pi pi-check-square',
      description: 'Boolean checkbox input',
      defaultProps: { label: 'Checkbox', binary: true },
      defaultStyles: {},
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Checkbox', bindable: true },
        { name: 'binary', label: 'Binary', type: 'boolean', defaultValue: true },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'radio',
      category: 'selection',
      label: 'Radio Group',
      icon: 'pi pi-circle',
      description: 'Radio button group',
      defaultProps: { label: 'Options', options: [], layout: 'vertical' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Options', bindable: true },
        { name: 'options', label: 'Options', type: 'json' },
        { name: 'layout', label: 'Layout', type: 'select', defaultValue: 'vertical', options: [{ label: 'Vertical', value: 'vertical' }, { label: 'Horizontal', value: 'horizontal' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'toggle',
      category: 'selection',
      label: 'Toggle Switch',
      icon: 'pi pi-power-off',
      description: 'Boolean toggle switch',
      defaultProps: { label: 'Toggle', onLabel: 'Yes', offLabel: 'No' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Toggle', bindable: true },
        { name: 'onLabel', label: 'On Label', type: 'string', defaultValue: 'Yes' },
        { name: 'offLabel', label: 'Off Label', type: 'string', defaultValue: 'No' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'chips',
      category: 'selection',
      label: 'Chips',
      icon: 'pi pi-tags',
      description: 'Tag/chip input',
      defaultProps: { label: 'Tags', separator: ',' },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Tags', bindable: true },
        { name: 'separator', label: 'Separator', type: 'string', defaultValue: ',' },
        { name: 'max', label: 'Max Items', type: 'number' },
        { name: 'allowDuplicate', label: 'Allow Duplicate', type: 'boolean', defaultValue: false },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Date/Time Components
    this.register({
      type: 'date-picker',
      category: 'datetime',
      label: 'Date Picker',
      icon: 'pi pi-calendar',
      description: 'Date selection input',
      defaultProps: { label: 'Date', dateFormat: 'mm/dd/yy', showIcon: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Date', bindable: true },
        { name: 'dateFormat', label: 'Date Format', type: 'string', defaultValue: 'mm/dd/yy' },
        { name: 'showIcon', label: 'Show Icon', type: 'boolean', defaultValue: true },
        { name: 'minDate', label: 'Min Date', type: 'string' },
        { name: 'maxDate', label: 'Max Date', type: 'string' },
        { name: 'selectionMode', label: 'Selection Mode', type: 'select', defaultValue: 'single', options: [{ label: 'Single', value: 'single' }, { label: 'Multiple', value: 'multiple' }, { label: 'Range', value: 'range' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'time-picker',
      category: 'datetime',
      label: 'Time Picker',
      icon: 'pi pi-clock',
      description: 'Time selection input',
      defaultProps: { label: 'Time', hourFormat: '12', showIcon: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Time', bindable: true },
        { name: 'hourFormat', label: 'Hour Format', type: 'select', defaultValue: '12', options: [{ label: '12 Hour', value: '12' }, { label: '24 Hour', value: '24' }] },
        { name: 'showIcon', label: 'Show Icon', type: 'boolean', defaultValue: true },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'datetime-picker',
      category: 'datetime',
      label: 'DateTime Picker',
      icon: 'pi pi-calendar-plus',
      description: 'Date and time selection',
      defaultProps: { label: 'Date & Time', showTime: true, showIcon: true },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Date & Time', bindable: true },
        { name: 'showTime', label: 'Show Time', type: 'boolean', defaultValue: true },
        { name: 'showIcon', label: 'Show Icon', type: 'boolean', defaultValue: true },
        { name: 'hourFormat', label: 'Hour Format', type: 'select', defaultValue: '12', options: [{ label: '12 Hour', value: '12' }, { label: '24 Hour', value: '24' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Data Components
    this.register({
      type: 'table',
      category: 'data',
      label: 'Data Table',
      icon: 'pi pi-table',
      description: 'Data table with sorting, filtering, pagination',
      defaultProps: {
        columns: [],
        paginator: true,
        rows: 10,
        sortable: true,
        filterable: true,
        selectionMode: 'none',
      },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'columns', label: 'Columns', type: 'json', description: 'Array of column definitions' },
        { name: 'dataSource', label: 'Data Source', type: 'data-source' },
        { name: 'paginator', label: 'Show Paginator', type: 'boolean', defaultValue: true },
        { name: 'rows', label: 'Rows Per Page', type: 'number', defaultValue: 10 },
        { name: 'rowsPerPageOptions', label: 'Page Size Options', type: 'json', defaultValue: [10, 25, 50, 100] },
        { name: 'sortable', label: 'Sortable', type: 'boolean', defaultValue: true },
        { name: 'filterable', label: 'Filterable', type: 'boolean', defaultValue: true },
        { name: 'globalFilter', label: 'Global Filter', type: 'boolean', defaultValue: true },
        { name: 'selectionMode', label: 'Selection Mode', type: 'select', defaultValue: 'none', options: [{ label: 'None', value: 'none' }, { label: 'Single', value: 'single' }, { label: 'Multiple', value: 'multiple' }] },
        { name: 'scrollable', label: 'Scrollable', type: 'boolean', defaultValue: false },
        { name: 'scrollHeight', label: 'Scroll Height', type: 'string', defaultValue: '400px' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Action Components
    this.register({
      type: 'button',
      category: 'action',
      label: 'Button',
      icon: 'pi pi-stop',
      description: 'Clickable button',
      defaultProps: { label: 'Button', icon: '', severity: 'primary', outlined: false },
      defaultStyles: {},
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Button', bindable: true },
        { name: 'icon', label: 'Icon', type: 'icon' },
        { name: 'iconPos', label: 'Icon Position', type: 'select', defaultValue: 'left', options: [{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }] },
        { name: 'severity', label: 'Severity', type: 'select', defaultValue: 'primary', options: [{ label: 'Primary', value: 'primary' }, { label: 'Secondary', value: 'secondary' }, { label: 'Success', value: 'success' }, { label: 'Info', value: 'info' }, { label: 'Warning', value: 'warn' }, { label: 'Help', value: 'help' }, { label: 'Danger', value: 'danger' }] },
        { name: 'outlined', label: 'Outlined', type: 'boolean', defaultValue: false },
        { name: 'text', label: 'Text Only', type: 'boolean', defaultValue: false },
        { name: 'raised', label: 'Raised', type: 'boolean', defaultValue: false },
        { name: 'rounded', label: 'Rounded', type: 'boolean', defaultValue: false },
        { name: 'size', label: 'Size', type: 'select', options: [{ label: 'Small', value: 'small' }, { label: 'Normal', value: '' }, { label: 'Large', value: 'large' }] },
        { name: 'loading', label: 'Loading', type: 'boolean', defaultValue: false, bindable: true },
        { name: 'disabled', label: 'Disabled', type: 'boolean', defaultValue: false, bindable: true },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'link',
      category: 'action',
      label: 'Link',
      icon: 'pi pi-link',
      description: 'Hyperlink',
      defaultProps: { text: 'Click here', href: '', target: '_self' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'text', label: 'Text', type: 'string', defaultValue: 'Click here', bindable: true },
        { name: 'href', label: 'URL', type: 'string', bindable: true },
        { name: 'routerLink', label: 'Router Link', type: 'string' },
        { name: 'target', label: 'Target', type: 'select', defaultValue: '_self', options: [{ label: 'Same Window', value: '_self' }, { label: 'New Window', value: '_blank' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Display Components
    this.register({
      type: 'label',
      category: 'display',
      label: 'Label',
      icon: 'pi pi-tag',
      description: 'Text label',
      defaultProps: { text: 'Label text', htmlTag: 'span' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'text', label: 'Text', type: 'string', defaultValue: 'Label text', bindable: true },
        { name: 'htmlTag', label: 'HTML Tag', type: 'select', defaultValue: 'span', options: [{ label: 'Span', value: 'span' }, { label: 'Paragraph', value: 'p' }, { label: 'Heading 1', value: 'h1' }, { label: 'Heading 2', value: 'h2' }, { label: 'Heading 3', value: 'h3' }, { label: 'Heading 4', value: 'h4' }] },
        { name: 'styleClass', label: 'CSS Class', type: 'string' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'badge',
      category: 'display',
      label: 'Badge',
      icon: 'pi pi-bookmark',
      description: 'Badge indicator',
      defaultProps: { value: '0', severity: 'info', size: 'normal' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'value', label: 'Value', type: 'string', defaultValue: '0', bindable: true },
        { name: 'severity', label: 'Severity', type: 'select', defaultValue: 'info', options: [{ label: 'Primary', value: 'primary' }, { label: 'Secondary', value: 'secondary' }, { label: 'Success', value: 'success' }, { label: 'Info', value: 'info' }, { label: 'Warning', value: 'warn' }, { label: 'Danger', value: 'danger' }] },
        { name: 'size', label: 'Size', type: 'select', defaultValue: 'normal', options: [{ label: 'Normal', value: 'normal' }, { label: 'Large', value: 'large' }, { label: 'XLarge', value: 'xlarge' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'tag',
      category: 'display',
      label: 'Tag',
      icon: 'pi pi-tag',
      description: 'Tag/chip display',
      defaultProps: { value: 'Tag', severity: 'primary', rounded: false },
      defaultStyles: {},
      propDefinitions: [
        { name: 'value', label: 'Value', type: 'string', defaultValue: 'Tag', bindable: true },
        { name: 'severity', label: 'Severity', type: 'select', defaultValue: 'primary', options: [{ label: 'Primary', value: 'primary' }, { label: 'Secondary', value: 'secondary' }, { label: 'Success', value: 'success' }, { label: 'Info', value: 'info' }, { label: 'Warning', value: 'warn' }, { label: 'Danger', value: 'danger' }] },
        { name: 'rounded', label: 'Rounded', type: 'boolean', defaultValue: false },
        { name: 'icon', label: 'Icon', type: 'icon' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'image',
      category: 'display',
      label: 'Image',
      icon: 'pi pi-image',
      description: 'Image display',
      defaultProps: { src: '', alt: '', preview: false },
      defaultStyles: { maxWidth: '100%' },
      propDefinitions: [
        { name: 'src', label: 'Source URL', type: 'string', bindable: true },
        { name: 'alt', label: 'Alt Text', type: 'string', bindable: true },
        { name: 'width', label: 'Width', type: 'string' },
        { name: 'height', label: 'Height', type: 'string' },
        { name: 'preview', label: 'Preview on Click', type: 'boolean', defaultValue: false },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'icon',
      category: 'display',
      label: 'Icon',
      icon: 'pi pi-star',
      description: 'Icon display',
      defaultProps: { icon: 'pi pi-star', size: '1rem', color: '' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'icon', label: 'Icon Class', type: 'icon', defaultValue: 'pi pi-star' },
        { name: 'size', label: 'Size', type: 'string', defaultValue: '1rem' },
        { name: 'color', label: 'Color', type: 'color' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'avatar',
      category: 'display',
      label: 'Avatar',
      icon: 'pi pi-user',
      description: 'User avatar',
      defaultProps: { label: '', image: '', icon: 'pi pi-user', size: 'normal', shape: 'circle' },
      defaultStyles: {},
      propDefinitions: [
        { name: 'label', label: 'Initials', type: 'string', bindable: true },
        { name: 'image', label: 'Image URL', type: 'string', bindable: true },
        { name: 'icon', label: 'Icon', type: 'icon', defaultValue: 'pi pi-user' },
        { name: 'size', label: 'Size', type: 'select', defaultValue: 'normal', options: [{ label: 'Normal', value: 'normal' }, { label: 'Large', value: 'large' }, { label: 'XLarge', value: 'xlarge' }] },
        { name: 'shape', label: 'Shape', type: 'select', defaultValue: 'circle', options: [{ label: 'Circle', value: 'circle' }, { label: 'Square', value: 'square' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Charts
    this.register({
      type: 'chart-bar',
      category: 'charts',
      label: 'Bar Chart',
      icon: 'pi pi-chart-bar',
      description: 'Bar/Column chart',
      defaultProps: { type: 'bar', data: null, options: {} },
      defaultStyles: { width: '100%', height: '300px' },
      propDefinitions: [
        { name: 'data', label: 'Chart Data', type: 'json', bindable: true },
        { name: 'options', label: 'Chart Options', type: 'json' },
        { name: 'horizontal', label: 'Horizontal', type: 'boolean', defaultValue: false },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'chart-line',
      category: 'charts',
      label: 'Line Chart',
      icon: 'pi pi-chart-line',
      description: 'Line/Area chart',
      defaultProps: { type: 'line', data: null, options: {} },
      defaultStyles: { width: '100%', height: '300px' },
      propDefinitions: [
        { name: 'data', label: 'Chart Data', type: 'json', bindable: true },
        { name: 'options', label: 'Chart Options', type: 'json' },
        { name: 'fill', label: 'Fill Area', type: 'boolean', defaultValue: false },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'chart-pie',
      category: 'charts',
      label: 'Pie Chart',
      icon: 'pi pi-chart-pie',
      description: 'Pie chart',
      defaultProps: { type: 'pie', data: null, options: {} },
      defaultStyles: { width: '100%', height: '300px' },
      propDefinitions: [
        { name: 'data', label: 'Chart Data', type: 'json', bindable: true },
        { name: 'options', label: 'Chart Options', type: 'json' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'chart-doughnut',
      category: 'charts',
      label: 'Doughnut Chart',
      icon: 'pi pi-circle',
      description: 'Doughnut chart',
      defaultProps: { type: 'doughnut', data: null, options: {} },
      defaultStyles: { width: '100%', height: '300px' },
      propDefinitions: [
        { name: 'data', label: 'Chart Data', type: 'json', bindable: true },
        { name: 'options', label: 'Chart Options', type: 'json' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    // Advanced Components
    this.register({
      type: 'stat-card',
      category: 'advanced',
      label: 'Stat Card',
      icon: 'pi pi-chart-line',
      description: 'Statistics display card',
      defaultProps: { title: 'Stat', value: '0', icon: 'pi pi-chart-line', color: '#4f46e5', trend: null },
      defaultStyles: {},
      propDefinitions: [
        { name: 'title', label: 'Title', type: 'string', defaultValue: 'Stat', bindable: true },
        { name: 'value', label: 'Value', type: 'string', defaultValue: '0', bindable: true },
        { name: 'icon', label: 'Icon', type: 'icon', defaultValue: 'pi pi-chart-line' },
        { name: 'color', label: 'Color', type: 'color', defaultValue: '#4f46e5' },
        { name: 'trend', label: 'Trend %', type: 'number', bindable: true },
        { name: 'trendLabel', label: 'Trend Label', type: 'string' },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'file-upload',
      category: 'advanced',
      label: 'File Upload',
      icon: 'pi pi-upload',
      description: 'File upload component',
      defaultProps: { label: 'Upload', multiple: false, accept: '', maxFileSize: 1000000 },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'label', label: 'Label', type: 'string', defaultValue: 'Upload' },
        { name: 'multiple', label: 'Multiple', type: 'boolean', defaultValue: false },
        { name: 'accept', label: 'Accept', type: 'string', description: 'e.g., image/*, .pdf' },
        { name: 'maxFileSize', label: 'Max Size (bytes)', type: 'number', defaultValue: 1000000 },
        { name: 'auto', label: 'Auto Upload', type: 'boolean', defaultValue: false },
        { name: 'mode', label: 'Mode', type: 'select', defaultValue: 'advanced', options: [{ label: 'Basic', value: 'basic' }, { label: 'Advanced', value: 'advanced' }] },
      ],
      allowChildren: false,
      isContainer: false,
    });

    this.register({
      type: 'form',
      category: 'advanced',
      label: 'Form',
      icon: 'pi pi-file-edit',
      description: 'Form container with validation',
      defaultProps: { layout: 'vertical', columns: 1 },
      defaultStyles: { width: '100%' },
      propDefinitions: [
        { name: 'layout', label: 'Layout', type: 'select', defaultValue: 'vertical', options: [{ label: 'Vertical', value: 'vertical' }, { label: 'Horizontal', value: 'horizontal' }, { label: 'Inline', value: 'inline' }] },
        { name: 'columns', label: 'Columns', type: 'number', defaultValue: 1 },
        { name: 'labelWidth', label: 'Label Width', type: 'string' },
      ],
      allowChildren: true,
      isContainer: true,
    });

    this.register({
      type: 'modal',
      category: 'layout',
      label: 'Modal Dialog',
      icon: 'pi pi-window-maximize',
      description: 'Modal dialog container',
      defaultProps: { header: 'Dialog', visible: false, modal: true, closable: true, draggable: false },
      defaultStyles: { width: '50vw' },
      propDefinitions: [
        { name: 'header', label: 'Header', type: 'string', defaultValue: 'Dialog', bindable: true },
        { name: 'visible', label: 'Visible', type: 'boolean', defaultValue: false, bindable: true },
        { name: 'modal', label: 'Modal', type: 'boolean', defaultValue: true },
        { name: 'closable', label: 'Closable', type: 'boolean', defaultValue: true },
        { name: 'draggable', label: 'Draggable', type: 'boolean', defaultValue: false },
        { name: 'resizable', label: 'Resizable', type: 'boolean', defaultValue: false },
        { name: 'maximizable', label: 'Maximizable', type: 'boolean', defaultValue: false },
      ],
      allowChildren: true,
      isContainer: true,
    });
  }

  private register(definition: ComponentDefinition): void {
    this.components.set(definition.type, definition);
  }

  private buildCategoryMap(): void {
    this.components.forEach((def, type) => {
      const existing = this.categoryMap.get(def.category) ?? [];
      existing.push(type);
      this.categoryMap.set(def.category, existing);
    });
  }

  // Public API

  get(type: ComponentType): ComponentDefinition | undefined {
    return this.components.get(type);
  }

  getAll(): ComponentDefinition[] {
    return Array.from(this.components.values());
  }

  getByCategory(category: ComponentCategory): ComponentDefinition[] {
    const types = this.categoryMap.get(category) ?? [];
    return types.map((t) => this.components.get(t)!).filter(Boolean);
  }

  getCategories(): ComponentCategory[] {
    return Array.from(this.categoryMap.keys());
  }

  getCategoryLabel(category: ComponentCategory): string {
    const labels: Record<ComponentCategory, string> = {
      layout: 'Layout',
      input: 'Input',
      selection: 'Selection',
      datetime: 'Date & Time',
      data: 'Data',
      action: 'Action',
      display: 'Display',
      feedback: 'Feedback',
      charts: 'Charts',
      advanced: 'Advanced',
    };
    return labels[category] ?? category;
  }

  isContainer(type: ComponentType): boolean {
    return this.components.get(type)?.isContainer ?? false;
  }

  allowsChildren(type: ComponentType): boolean {
    return this.components.get(type)?.allowChildren ?? false;
  }

  getDefaultProps(type: ComponentType): Record<string, unknown> {
    return { ...(this.components.get(type)?.defaultProps ?? {}) };
  }

  getDefaultStyles(type: ComponentType): Record<string, string> {
    return { ...(this.components.get(type)?.defaultStyles ?? {}) };
  }

  getPropDefinitions(type: ComponentType): PropDefinition[] {
    return this.components.get(type)?.propDefinitions ?? [];
  }
}
