import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// PrimeNG Components
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ChipsModule } from 'primeng/chips';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TabsModule } from 'primeng/tabs';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { DividerModule } from 'primeng/divider';
import { BadgeModule } from 'primeng/badge';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { ImageModule } from 'primeng/image';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { TooltipModule } from 'primeng/tooltip';
import { FloatLabelModule } from 'primeng/floatlabel';

import { ComponentNode, ComponentType } from '../../../models';
import { ComponentRegistry } from '../../../registry/component-registry';

@Component({
  selector: 'app-dynamic-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    DropdownModule,
    MultiSelectModule,
    CheckboxModule,
    RadioButtonModule,
    ToggleSwitchModule,
    ChipsModule,
    DatePickerModule,
    TableModule,
    ButtonModule,
    CardModule,
    TabsModule,
    AccordionModule,
    PanelModule,
    DividerModule,
    BadgeModule,
    TagModule,
    AvatarModule,
    ImageModule,
    ChartModule,
    DialogModule,
    FileUploadModule,
    TooltipModule,
    FloatLabelModule,
  ],
  template: `
    @switch (node.type) {
      <!-- Layout Components -->
      @case ('container') {
        <div
          class="dynamic-container"
          [ngStyle]="containerStyles()"
          [attr.data-component-id]="node.id"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </div>
      }

      @case ('row') {
        <div
          class="dynamic-row"
          [ngStyle]="rowStyles()"
          [attr.data-component-id]="node.id"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </div>
      }

      @case ('column') {
        <div
          class="dynamic-column"
          [ngStyle]="columnStyles()"
          [attr.data-component-id]="node.id"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </div>
      }

      @case ('card') {
        <p-card
          [header]="getProp('title')"
          [subheader]="getProp('subTitle')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </p-card>
      }

      @case ('panel') {
        <p-panel
          [header]="getProp('header')"
          [toggleable]="getProp('toggleable')"
          [collapsed]="getProp('collapsed')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </p-panel>
      }

      @case ('divider') {
        <p-divider
          [layout]="getProp('layout')"
          [type]="getProp('type')"
          [attr.data-component-id]="node.id"
        ></p-divider>
      }

      @case ('spacer') {
        <div
          class="dynamic-spacer"
          [ngStyle]="{ height: getProp('height'), flex: getProp('flex') ? '1' : 'none' }"
          [attr.data-component-id]="node.id"
        ></div>
      }

      <!-- Input Components -->
      @case ('input') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <input
              pInputText
              [id]="node.id"
              [type]="getProp('type') || 'text'"
              [placeholder]="getProp('placeholder')"
              [disabled]="getProp('disabled')"
              [readonly]="getProp('readonly')"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            />
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      @case ('number') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-inputnumber
              [inputId]="node.id"
              [showButtons]="getProp('showButtons')"
              [min]="getProp('min')"
              [max]="getProp('max')"
              [step]="getProp('step') || 1"
              [prefix]="getProp('prefix')"
              [suffix]="getProp('suffix')"
              [mode]="getProp('mode') || 'decimal'"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-inputnumber>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      @case ('textarea') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <textarea
              pTextarea
              [id]="node.id"
              [rows]="getProp('rows') || 5"
              [autoResize]="getProp('autoResize')"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></textarea>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      <!-- Selection Components -->
      @case ('dropdown') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-dropdown
              [inputId]="node.id"
              [options]="getOptions()"
              [optionLabel]="getProp('optionLabel') || 'label'"
              [optionValue]="getProp('optionValue') || 'value'"
              [filter]="getProp('filter')"
              [showClear]="getProp('showClear')"
              [placeholder]="getProp('placeholder')"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-dropdown>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      @case ('multi-select') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-multiselect
              [inputId]="node.id"
              [options]="getOptions()"
              [filter]="getProp('filter')"
              [showClear]="getProp('showClear')"
              [maxSelectedLabels]="getProp('maxSelectedLabels') || 3"
              [placeholder]="getProp('placeholder')"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-multiselect>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      @case ('checkbox') {
        <div class="field-checkbox" [attr.data-component-id]="node.id">
          <p-checkbox
            [inputId]="node.id"
            [binary]="getProp('binary')"
            [ngModel]="getValue()"
            (ngModelChange)="onValueChange($event)"
          ></p-checkbox>
          <label [for]="node.id">{{ getProp('label') }}</label>
        </div>
      }

      @case ('toggle') {
        <div class="field-checkbox" [attr.data-component-id]="node.id">
          <label [for]="node.id">{{ getProp('label') }}</label>
          <p-toggleswitch
            [inputId]="node.id"
            [ngModel]="getValue()"
            (ngModelChange)="onValueChange($event)"
          ></p-toggleswitch>
        </div>
      }

      @case ('chips') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-chips
              [inputId]="node.id"
              [separator]="getProp('separator')"
              [max]="getProp('max')"
              [allowDuplicate]="getProp('allowDuplicate')"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-chips>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      <!-- Date Components -->
      @case ('date-picker') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-datepicker
              [inputId]="node.id"
              [dateFormat]="getProp('dateFormat') || 'mm/dd/yy'"
              [showIcon]="getProp('showIcon')"
              [selectionMode]="getProp('selectionMode') || 'single'"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-datepicker>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      @case ('datetime-picker') {
        <div class="field" [attr.data-component-id]="node.id">
          <p-floatlabel>
            <p-datepicker
              [inputId]="node.id"
              [showTime]="true"
              [showIcon]="getProp('showIcon')"
              [hourFormat]="getProp('hourFormat') || '12'"
              [ngModel]="getValue()"
              (ngModelChange)="onValueChange($event)"
              [ngStyle]="node.styles"
            ></p-datepicker>
            <label [for]="node.id">{{ getProp('label') }}</label>
          </p-floatlabel>
        </div>
      }

      <!-- Action Components -->
      @case ('button') {
        <p-button
          [label]="getProp('label')"
          [icon]="getProp('icon')"
          [iconPos]="getProp('iconPos') || 'left'"
          [severity]="getProp('severity') || 'primary'"
          [outlined]="getProp('outlined')"
          [text]="getProp('text')"
          [raised]="getProp('raised')"
          [rounded]="getProp('rounded')"
          [size]="getProp('size')"
          [loading]="getProp('loading')"
          [disabled]="getProp('disabled')"
          (onClick)="onButtonClick($event)"
          [attr.data-component-id]="node.id"
        ></p-button>
      }

      @case ('link') {
        @if (getProp('routerLink')) {
          <a
            [routerLink]="getProp('routerLink')"
            [attr.data-component-id]="node.id"
          >{{ getProp('text') }}</a>
        } @else {
          <a
            [href]="getProp('href')"
            [target]="getProp('target') || '_self'"
            [attr.data-component-id]="node.id"
          >{{ getProp('text') }}</a>
        }
      }

      <!-- Display Components -->
      @case ('label') {
        @switch (getProp('htmlTag')) {
          @case ('h1') {
            <h1 [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</h1>
          }
          @case ('h2') {
            <h2 [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</h2>
          }
          @case ('h3') {
            <h3 [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</h3>
          }
          @case ('h4') {
            <h4 [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</h4>
          }
          @case ('p') {
            <p [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</p>
          }
          @default {
            <span [attr.data-component-id]="node.id" [ngStyle]="node.styles">{{ getProp('text') }}</span>
          }
        }
      }

      @case ('badge') {
        <p-badge
          [value]="getProp('value')"
          [severity]="getProp('severity')"
          [size]="getProp('size')"
          [attr.data-component-id]="node.id"
        ></p-badge>
      }

      @case ('tag') {
        <p-tag
          [value]="getProp('value')"
          [severity]="getProp('severity')"
          [rounded]="getProp('rounded')"
          [icon]="getProp('icon')"
          [attr.data-component-id]="node.id"
        ></p-tag>
      }

      @case ('avatar') {
        <p-avatar
          [label]="getProp('label')"
          [image]="getProp('image')"
          [icon]="getProp('icon') || 'pi pi-user'"
          [size]="getProp('size')"
          [shape]="getProp('shape') || 'circle'"
          [attr.data-component-id]="node.id"
        ></p-avatar>
      }

      @case ('image') {
        <p-image
          [src]="getProp('src')"
          [alt]="getProp('alt')"
          [width]="getProp('width')"
          [height]="getProp('height')"
          [preview]="getProp('preview')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        ></p-image>
      }

      @case ('icon') {
        <i
          [class]="getProp('icon')"
          [ngStyle]="{ fontSize: getProp('size'), color: getProp('color') }"
          [attr.data-component-id]="node.id"
        ></i>
      }

      <!-- Chart Components -->
      @case ('chart-bar') {
        <p-chart
          type="bar"
          [data]="getChartData()"
          [options]="getProp('options')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        ></p-chart>
      }

      @case ('chart-line') {
        <p-chart
          type="line"
          [data]="getChartData()"
          [options]="getProp('options')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        ></p-chart>
      }

      @case ('chart-pie') {
        <p-chart
          type="pie"
          [data]="getChartData()"
          [options]="getProp('options')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        ></p-chart>
      }

      @case ('chart-doughnut') {
        <p-chart
          type="doughnut"
          [data]="getChartData()"
          [options]="getProp('options')"
          [attr.data-component-id]="node.id"
          [ngStyle]="node.styles"
        ></p-chart>
      }

      <!-- Advanced Components -->
      @case ('stat-card') {
        <div class="stat-card" [ngStyle]="{ '--stat-color': getProp('color') }" [attr.data-component-id]="node.id">
          <div class="stat-icon">
            <i [class]="getProp('icon')"></i>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ getProp('value') }}</span>
            <span class="stat-title">{{ getProp('title') }}</span>
            @if (getProp('trend') !== null && getProp('trend') !== undefined) {
              <span class="stat-trend" [class.positive]="getProp('trend') > 0" [class.negative]="getProp('trend') < 0">
                <i [class]="getProp('trend') > 0 ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"></i>
                {{ getProp('trend') }}%
              </span>
            }
          </div>
        </div>
      }

      @case ('modal') {
        <p-dialog
          [header]="getProp('header')"
          [(visible)]="dialogVisible"
          [modal]="getProp('modal')"
          [closable]="getProp('closable')"
          [draggable]="getProp('draggable')"
          [resizable]="getProp('resizable')"
          [maximizable]="getProp('maximizable')"
          [ngStyle]="node.styles"
          [attr.data-component-id]="node.id"
        >
          @for (child of node.children; track child.id) {
            <app-dynamic-component
              [node]="child"
              [data]="data"
              [designMode]="designMode"
              (componentClick)="onChildClick($event)"
              (valueChange)="onChildValueChange($event)"
            ></app-dynamic-component>
          }
        </p-dialog>
      }

      @default {
        <div class="unknown-component" [attr.data-component-id]="node.id">
          Unknown component: {{ node.type }}
        </div>
      }
    }
  `,
  styles: [`
    :host {
      display: contents;
    }

    .dynamic-container {
      display: flex;
      flex-direction: column;
    }

    .dynamic-row {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
    }

    .dynamic-column {
      display: flex;
      flex-direction: column;
    }

    .dynamic-spacer {
      display: block;
    }

    .field {
      margin-bottom: 1rem;
    }

    .field-checkbox {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 0.5rem;
      padding: 1.5rem;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      width: 3rem;
      height: 3rem;
      border-radius: 0.5rem;
      background: var(--stat-color, #4f46e5);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
    }

    .stat-icon i {
      font-size: 1.25rem;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1f2937;
    }

    .stat-title {
      font-size: 0.875rem;
      color: #6b7280;
    }

    .stat-trend {
      font-size: 0.75rem;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin-top: 0.25rem;
    }

    .stat-trend.positive {
      color: #10b981;
    }

    .stat-trend.negative {
      color: #ef4444;
    }

    .unknown-component {
      padding: 1rem;
      background: #fef3c7;
      border: 1px dashed #f59e0b;
      border-radius: 0.25rem;
      color: #92400e;
    }
  `],
})
export class DynamicComponentComponent implements OnInit, OnChanges {
  @Input() node!: ComponentNode;
  @Input() data: Record<string, unknown> = {};
  @Input() designMode = false;

  @Output() componentClick = new EventEmitter<{ id: string; event: Event }>();
  @Output() valueChange = new EventEmitter<{ id: string; value: unknown }>();
  @Output() actionTrigger = new EventEmitter<{ id: string; action: string; event: Event }>();

  dialogVisible = false;

  constructor(private registry: ComponentRegistry) {}

  ngOnInit(): void {
    if (this.node.type === 'modal') {
      this.dialogVisible = this.getProp('visible') as boolean;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['node'] && this.node.type === 'modal') {
      this.dialogVisible = this.getProp('visible') as boolean;
    }
  }

  getProp(name: string): unknown {
    return this.node.props[name];
  }

  getValue(): unknown {
    // Check bindings first
    const binding = this.node.bindings.find((b) => b.targetProperty === 'value');
    if (binding && binding.sourcePath && this.data) {
      return this.getNestedValue(this.data, binding.sourcePath);
    }
    return this.node.props['value'];
  }

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split('.').reduce((current, key) => {
      return current && typeof current === 'object' ? (current as Record<string, unknown>)[key] : undefined;
    }, obj as unknown);
  }

  getOptions(): unknown[] {
    const options = this.getProp('options');
    if (Array.isArray(options)) {
      return options;
    }
    return [];
  }

  getChartData(): unknown {
    const data = this.getProp('data');
    if (data) {
      return data;
    }
    // Return sample data if none provided
    return {
      labels: ['A', 'B', 'C', 'D'],
      datasets: [
        {
          label: 'Dataset',
          data: [12, 19, 3, 5],
          backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'],
        },
      ],
    };
  }

  containerStyles(): Record<string, string> {
    const styles: Record<string, string> = {
      ...this.node.styles,
      display: 'flex',
      flexDirection: (this.node.props['direction'] as string) || 'column',
    };
    if (this.node.props['gap']) {
      styles['gap'] = this.node.props['gap'] as string;
    }
    if (this.node.props['padding']) {
      styles['padding'] = this.node.props['padding'] as string;
    }
    if (this.node.props['alignItems']) {
      styles['alignItems'] = this.node.props['alignItems'] as string;
    }
    if (this.node.props['justifyContent']) {
      styles['justifyContent'] = this.node.props['justifyContent'] as string;
    }
    return styles;
  }

  rowStyles(): Record<string, string> {
    const styles: Record<string, string> = {
      ...this.node.styles,
      display: 'flex',
      flexDirection: 'row',
    };
    if (this.node.props['gap']) {
      styles['gap'] = this.node.props['gap'] as string;
    }
    if (this.node.props['wrap']) {
      styles['flexWrap'] = 'wrap';
    }
    if (this.node.props['alignItems']) {
      styles['alignItems'] = this.node.props['alignItems'] as string;
    }
    return styles;
  }

  columnStyles(): Record<string, string> {
    const span = (this.node.props['span'] as number) || 12;
    const styles: Record<string, string> = {
      ...this.node.styles,
      flex: `0 0 ${(span / 12) * 100}%`,
      maxWidth: `${(span / 12) * 100}%`,
    };
    if (this.node.props['gap']) {
      styles['gap'] = this.node.props['gap'] as string;
    }
    return styles;
  }

  onValueChange(value: unknown): void {
    this.valueChange.emit({ id: this.node.id, value });
  }

  onButtonClick(event: Event): void {
    this.componentClick.emit({ id: this.node.id, event });
    this.actionTrigger.emit({ id: this.node.id, action: 'click', event });
  }

  onChildClick(event: { id: string; event: Event }): void {
    this.componentClick.emit(event);
  }

  onChildValueChange(event: { id: string; value: unknown }): void {
    this.valueChange.emit(event);
  }
}
