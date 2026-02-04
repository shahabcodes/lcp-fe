import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { ColorPickerModule } from 'primeng/colorpicker';
import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TabsModule } from 'primeng/tabs';
import { TextareaModule } from 'primeng/textarea';

import { ComponentNode, PropDefinition } from '../../../models';
import { ComponentRegistry } from '../../../registry/component-registry';

interface PropertyGroup {
  name: string;
  properties: PropDefinition[];
}

@Component({
  selector: 'app-property-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    InputNumberModule,
    DropdownModule,
    CheckboxModule,
    ColorPickerModule,
    AccordionModule,
    ButtonModule,
    DividerModule,
    TabsModule,
    TextareaModule,
  ],
  template: `
    <div class="property-panel">
      @if (component) {
        <div class="panel-header">
          <div class="component-info">
            <i [class]="getComponentIcon()"></i>
            <div class="component-details">
              <span class="component-type">{{ getComponentLabel() }}</span>
              <span class="component-id">{{ component.id }}</span>
            </div>
          </div>
          <p-button
            icon="pi pi-trash"
            severity="danger"
            [text]="true"
            [rounded]="true"
            (onClick)="onDelete()"
          ></p-button>
        </div>

        <p-tabs>
          <p-tablist>
            <p-tab value="0">Properties</p-tab>
            <p-tab value="1">Styles</p-tab>
            <p-tab value="2">Data</p-tab>
          </p-tablist>
          <p-tabpanels>
            <!-- Properties Tab -->
            <p-tabpanel value="0">
              <div class="properties-content">
                <!-- Component Name -->
                <div class="property-row">
                  <label>Name</label>
                  <input
                    pInputText
                    [value]="component.name"
                    (change)="onChange('name', $event)"
                  />
                </div>

                <p-divider></p-divider>

                <!-- Dynamic Properties -->
                @for (prop of propDefinitions(); track prop.name) {
                  <div class="property-row">
                    <label>{{ prop.label }}</label>
                    @switch (prop.type) {
                      @case ('string') {
                        <input
                          pInputText
                          [value]="getPropertyValue(prop.name)"
                          (change)="onChange(prop.name, $event)"
                          [placeholder]="prop.placeholder || ''"
                        />
                      }

                      @case ('number') {
                        <p-inputnumber
                          [ngModel]="getPropertyValue(prop.name)"
                          (ngModelChange)="onValueChange(prop.name, $event)"
                        ></p-inputnumber>
                      }

                      @case ('boolean') {
                        <p-checkbox
                          [ngModel]="getPropertyValue(prop.name)"
                          (ngModelChange)="onValueChange(prop.name, $event)"
                          [binary]="true"
                        ></p-checkbox>
                      }

                      @case ('select') {
                        <p-dropdown
                          [options]="prop.options || []"
                          [ngModel]="getPropertyValue(prop.name)"
                          (ngModelChange)="onValueChange(prop.name, $event)"
                          optionLabel="label"
                          optionValue="value"
                          [placeholder]="'Select'"
                        ></p-dropdown>
                      }

                      @case ('color') {
                        <p-colorpicker
                          [ngModel]="getPropertyValue(prop.name)"
                          (ngModelChange)="onValueChange(prop.name, $event)"
                        ></p-colorpicker>
                      }

                      @case ('icon') {
                        <input
                          pInputText
                          [value]="getPropertyValue(prop.name)"
                          (change)="onChange(prop.name, $event)"
                          placeholder="e.g., pi pi-home"
                        />
                      }

                      @case ('json') {
                        <textarea
                          pTextarea
                          [value]="getJsonValue(prop.name)"
                          (change)="onJsonChange(prop.name, $event)"
                          [rows]="3"
                        ></textarea>
                      }

                      @default {
                        <input
                          pInputText
                          [value]="getPropertyValue(prop.name)"
                          (change)="onChange(prop.name, $event)"
                        />
                      }
                    }
                    @if (prop.description) {
                      <small class="property-hint">{{ prop.description }}</small>
                    }
                  </div>
                }
              </div>
            </p-tabpanel>

            <!-- Styles Tab -->
            <p-tabpanel value="1">
              <div class="properties-content">
                <p-accordion [multiple]="true" [activeIndex]="[0, 1]">
                  <!-- Size & Position -->
                  <p-accordion-panel>
                    <ng-template pTemplate="header">Size & Layout</ng-template>
                    <ng-template pTemplate="content">
                      <div class="property-row">
                        <label>Width</label>
                        <input
                          pInputText
                          [value]="getStyleValue('width')"
                          (change)="onStyleChange('width', $event)"
                          placeholder="e.g., 100%, 300px"
                        />
                      </div>
                      <div class="property-row">
                        <label>Height</label>
                        <input
                          pInputText
                          [value]="getStyleValue('height')"
                          (change)="onStyleChange('height', $event)"
                          placeholder="e.g., auto, 200px"
                        />
                      </div>
                      <div class="property-row">
                        <label>Min Width</label>
                        <input
                          pInputText
                          [value]="getStyleValue('minWidth')"
                          (change)="onStyleChange('minWidth', $event)"
                        />
                      </div>
                      <div class="property-row">
                        <label>Max Width</label>
                        <input
                          pInputText
                          [value]="getStyleValue('maxWidth')"
                          (change)="onStyleChange('maxWidth', $event)"
                        />
                      </div>
                    </ng-template>
                  </p-accordion-panel>

                  <!-- Spacing -->
                  <p-accordion-panel>
                    <ng-template pTemplate="header">Spacing</ng-template>
                    <ng-template pTemplate="content">
                      <div class="property-row">
                        <label>Margin</label>
                        <input
                          pInputText
                          [value]="getStyleValue('margin')"
                          (change)="onStyleChange('margin', $event)"
                          placeholder="e.g., 1rem, 10px 20px"
                        />
                      </div>
                      <div class="property-row">
                        <label>Padding</label>
                        <input
                          pInputText
                          [value]="getStyleValue('padding')"
                          (change)="onStyleChange('padding', $event)"
                          placeholder="e.g., 1rem, 10px 20px"
                        />
                      </div>
                      <div class="property-row">
                        <label>Gap</label>
                        <input
                          pInputText
                          [value]="getStyleValue('gap')"
                          (change)="onStyleChange('gap', $event)"
                          placeholder="e.g., 1rem"
                        />
                      </div>
                    </ng-template>
                  </p-accordion-panel>

                  <!-- Appearance -->
                  <p-accordion-panel>
                    <ng-template pTemplate="header">Appearance</ng-template>
                    <ng-template pTemplate="content">
                      <div class="property-row">
                        <label>Background</label>
                        <input
                          pInputText
                          [value]="getStyleValue('backgroundColor')"
                          (change)="onStyleChange('backgroundColor', $event)"
                          placeholder="e.g., #ffffff"
                        />
                      </div>
                      <div class="property-row">
                        <label>Text Color</label>
                        <input
                          pInputText
                          [value]="getStyleValue('color')"
                          (change)="onStyleChange('color', $event)"
                        />
                      </div>
                      <div class="property-row">
                        <label>Border Radius</label>
                        <input
                          pInputText
                          [value]="getStyleValue('borderRadius')"
                          (change)="onStyleChange('borderRadius', $event)"
                          placeholder="e.g., 0.5rem"
                        />
                      </div>
                      <div class="property-row">
                        <label>Border</label>
                        <input
                          pInputText
                          [value]="getStyleValue('border')"
                          (change)="onStyleChange('border', $event)"
                          placeholder="e.g., 1px solid #ccc"
                        />
                      </div>
                      <div class="property-row">
                        <label>Box Shadow</label>
                        <input
                          pInputText
                          [value]="getStyleValue('boxShadow')"
                          (change)="onStyleChange('boxShadow', $event)"
                        />
                      </div>
                    </ng-template>
                  </p-accordion-panel>

                  <!-- Typography -->
                  <p-accordion-panel>
                    <ng-template pTemplate="header">Typography</ng-template>
                    <ng-template pTemplate="content">
                      <div class="property-row">
                        <label>Font Size</label>
                        <input
                          pInputText
                          [value]="getStyleValue('fontSize')"
                          (change)="onStyleChange('fontSize', $event)"
                          placeholder="e.g., 1rem, 14px"
                        />
                      </div>
                      <div class="property-row">
                        <label>Font Weight</label>
                        <p-dropdown
                          [options]="fontWeightOptions"
                          [ngModel]="getStyleValue('fontWeight')"
                          (ngModelChange)="onStyleValueChange('fontWeight', $event)"
                          optionLabel="label"
                          optionValue="value"
                          [placeholder]="'Normal'"
                        ></p-dropdown>
                      </div>
                      <div class="property-row">
                        <label>Text Align</label>
                        <p-dropdown
                          [options]="textAlignOptions"
                          [ngModel]="getStyleValue('textAlign')"
                          (ngModelChange)="onStyleValueChange('textAlign', $event)"
                          optionLabel="label"
                          optionValue="value"
                          [placeholder]="'Left'"
                        ></p-dropdown>
                      </div>
                    </ng-template>
                  </p-accordion-panel>

                  <!-- Custom CSS Class -->
                  <p-accordion-panel>
                    <ng-template pTemplate="header">Custom</ng-template>
                    <ng-template pTemplate="content">
                      <div class="property-row">
                        <label>CSS Class</label>
                        <input
                          pInputText
                          [value]="getStyleValue('customClass')"
                          (change)="onStyleChange('customClass', $event)"
                          placeholder="Custom CSS classes"
                        />
                      </div>
                    </ng-template>
                  </p-accordion-panel>
                </p-accordion>
              </div>
            </p-tabpanel>

            <!-- Data Tab -->
            <p-tabpanel value="2">
              <div class="properties-content">
                <div class="empty-state">
                  <i class="pi pi-database"></i>
                  <p>Data binding configuration</p>
                  <small>Connect this component to data sources</small>
                </div>
              </div>
            </p-tabpanel>
          </p-tabpanels>
        </p-tabs>
      } @else {
        <div class="no-selection">
          <i class="pi pi-mouse-pointer"></i>
          <p>Select a component</p>
          <small>Click on a component in the canvas to edit its properties</small>
        </div>
      }
    </div>
  `,
  styles: [`
    .property-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .component-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .component-info > i {
      font-size: 1.25rem;
      color: #4f46e5;
    }

    .component-details {
      display: flex;
      flex-direction: column;
    }

    .component-type {
      font-weight: 600;
      color: #1e293b;
    }

    .component-id {
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .properties-content {
      padding: 1rem;
    }

    .property-row {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      margin-bottom: 0.75rem;
    }

    .property-row label {
      font-size: 0.75rem;
      font-weight: 500;
      color: #64748b;
      text-transform: uppercase;
    }

    .property-row input,
    .property-row :deep(.p-dropdown),
    .property-row :deep(.p-inputnumber) {
      width: 100%;
    }

    .property-hint {
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .no-selection,
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      text-align: center;
      color: #94a3b8;
    }

    .no-selection i,
    .empty-state i {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .no-selection p,
    .empty-state p {
      margin: 0;
      font-weight: 500;
      color: #64748b;
    }

    .no-selection small,
    .empty-state small {
      margin-top: 0.25rem;
    }

    :host ::ng-deep .p-tabpanels {
      padding: 0;
    }

    :host ::ng-deep .p-accordion-content {
      padding: 0.75rem;
    }
  `],
})
export class PropertyPanelComponent {
  @Input() component: ComponentNode | null = null;

  @Output() propertyChange = new EventEmitter<{
    property: string;
    value: unknown;
  }>();
  @Output() deleteComponent = new EventEmitter<string>();

  propDefinitions = computed(() => {
    if (!this.component) return [];
    return this.registry.getPropDefinitions(this.component.type);
  });

  fontWeightOptions = [
    { label: 'Normal', value: 'normal' },
    { label: 'Medium', value: '500' },
    { label: 'Semi Bold', value: '600' },
    { label: 'Bold', value: '700' },
  ];

  textAlignOptions = [
    { label: 'Left', value: 'left' },
    { label: 'Center', value: 'center' },
    { label: 'Right', value: 'right' },
    { label: 'Justify', value: 'justify' },
  ];

  constructor(private registry: ComponentRegistry) {}

  getComponentIcon(): string {
    if (!this.component) return '';
    return this.registry.get(this.component.type)?.icon ?? 'pi pi-box';
  }

  getComponentLabel(): string {
    if (!this.component) return '';
    return this.registry.get(this.component.type)?.label ?? this.component.type;
  }

  getPropertyValue(name: string): unknown {
    return this.component?.props[name] ?? '';
  }

  getStyleValue(name: string): string {
    const styles = this.component?.styles as Record<string, string> | undefined;
    return styles?.[name] ?? '';
  }

  getJsonValue(name: string): string {
    const value = this.component?.props[name];
    if (!value) return '';
    return JSON.stringify(value, null, 2);
  }

  onChange(property: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.propertyChange.emit({ property, value });
  }

  onValueChange(property: string, value: unknown): void {
    this.propertyChange.emit({ property, value });
  }

  onStyleChange(property: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.propertyChange.emit({ property: `styles.${property}`, value });
  }

  onStyleValueChange(property: string, value: unknown): void {
    this.propertyChange.emit({ property: `styles.${property}`, value });
  }

  onJsonChange(property: string, event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    try {
      const parsed = JSON.parse(value);
      this.propertyChange.emit({ property, value: parsed });
    } catch {
      // Invalid JSON, don't emit
    }
  }

  onDelete(): void {
    if (this.component) {
      this.deleteComponent.emit(this.component.id);
    }
  }
}
