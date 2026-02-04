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
import {
  FormBuilder,
  FormGroup,
  FormControl,
  ReactiveFormsModule,
  Validators,
  ValidatorFn,
} from '@angular/forms';

// PrimeNG Components
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { FloatLabelModule } from 'primeng/floatlabel';
import { MessageModule } from 'primeng/message';

import {
  FormFieldConfig,
  FormConfig,
  ValidationConfig,
  ColumnSchema,
} from '../../../models';
import { LookupService } from '../../../core/services/lookup.service';
import { SchemaService } from '../../../core/services/schema.service';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    DropdownModule,
    MultiSelectModule,
    CheckboxModule,
    RadioButtonModule,
    ToggleSwitchModule,
    DatePickerModule,
    ButtonModule,
    FloatLabelModule,
    MessageModule,
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="dynamic-form" [class]="layoutClass()">
      <div class="form-grid" [style.grid-template-columns]="gridColumns()">
        @for (field of fields(); track field.name) {
          @if (isFieldVisible(field)) {
            <div class="form-field" [class.has-error]="hasError(field.name)" [style.grid-column]="getGridColumn(field)">
              @switch (field.type) {
                @case ('text') {
                  <p-floatlabel>
                    <input
                      pInputText
                      [id]="field.name"
                      [formControlName]="field.name"
                      [placeholder]="field.placeholder"
                      [readonly]="field.readonly"
                    />
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('email') {
                  <p-floatlabel>
                    <input
                      pInputText
                      type="email"
                      [id]="field.name"
                      [formControlName]="field.name"
                      [placeholder]="field.placeholder"
                      [readonly]="field.readonly"
                    />
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('password') {
                  <p-floatlabel>
                    <input
                      pInputText
                      type="password"
                      [id]="field.name"
                      [formControlName]="field.name"
                      [placeholder]="field.placeholder"
                    />
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('number') {
                  <p-floatlabel>
                    <p-inputnumber
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      [readonly]="field.readonly"
                    ></p-inputnumber>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('textarea') {
                  <p-floatlabel>
                    <textarea
                      pTextarea
                      [id]="field.name"
                      [formControlName]="field.name"
                      [rows]="5"
                      [readonly]="field.readonly"
                    ></textarea>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('select') {
                  <p-floatlabel>
                    <p-dropdown
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      [options]="getFieldOptions(field)"
                      optionLabel="label"
                      optionValue="value"
                      [filter]="true"
                      [showClear]="!isRequired(field)"
                      [placeholder]="field.placeholder || 'Select'"
                    ></p-dropdown>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('multiselect') {
                  <p-floatlabel>
                    <p-multiselect
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      [options]="getFieldOptions(field)"
                      optionLabel="label"
                      optionValue="value"
                      [filter]="true"
                      [placeholder]="field.placeholder || 'Select'"
                    ></p-multiselect>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('checkbox') {
                  <div class="field-checkbox">
                    <p-checkbox
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      [binary]="true"
                    ></p-checkbox>
                    <label [for]="field.name">{{ field.label }}</label>
                  </div>
                }

                @case ('toggle') {
                  <div class="field-toggle">
                    <label [for]="field.name">{{ field.label }}</label>
                    <p-toggleswitch
                      [inputId]="field.name"
                      [formControlName]="field.name"
                    ></p-toggleswitch>
                  </div>
                }

                @case ('date') {
                  <p-floatlabel>
                    <p-datepicker
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      dateFormat="mm/dd/yy"
                      [showIcon]="true"
                      [readonlyInput]="field.readonly"
                    ></p-datepicker>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @case ('datetime') {
                  <p-floatlabel>
                    <p-datepicker
                      [inputId]="field.name"
                      [formControlName]="field.name"
                      [showTime]="true"
                      [showIcon]="true"
                      [readonlyInput]="field.readonly"
                    ></p-datepicker>
                    <label [for]="field.name">{{ field.label }} @if (isRequired(field)) { <span class="required">*</span> }</label>
                  </p-floatlabel>
                }

                @default {
                  <p-floatlabel>
                    <input
                      pInputText
                      [id]="field.name"
                      [formControlName]="field.name"
                      [placeholder]="field.placeholder"
                    />
                    <label [for]="field.name">{{ field.label }}</label>
                  </p-floatlabel>
                }
              }

              @if (field.help) {
                <small class="field-help">{{ field.help }}</small>
              }

              @if (hasError(field.name)) {
                <small class="field-error">{{ getErrorMessage(field) }}</small>
              }
            </div>
          }
        }
      </div>

      @if (showActions()) {
        <div class="form-actions">
          @if (showReset()) {
            <p-button
              type="button"
              label="Reset"
              severity="secondary"
              [outlined]="true"
              (onClick)="onReset()"
            ></p-button>
          }
          <p-button
            type="submit"
            [label]="submitLabel()"
            [loading]="submitting()"
            [disabled]="!form.valid || submitting()"
          ></p-button>
        </div>
      }
    </form>
  `,
  styles: [`
    .dynamic-form {
      width: 100%;
    }

    .form-grid {
      display: grid;
      gap: 1.5rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .form-field.has-error :deep(input),
    .form-field.has-error :deep(.p-dropdown),
    .form-field.has-error :deep(.p-inputnumber),
    .form-field.has-error :deep(textarea) {
      border-color: #ef4444;
    }

    .field-checkbox,
    .field-toggle {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 2.5rem;
    }

    .field-help {
      color: #6b7280;
      margin-top: 0.25rem;
    }

    .field-error {
      color: #ef4444;
      margin-top: 0.25rem;
    }

    .required {
      color: #ef4444;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
    }

    .layout-horizontal .form-grid {
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    }

    .layout-inline .form-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: flex-end;
    }

    .layout-inline .form-field {
      flex: 1;
      min-width: 150px;
    }
  `],
})
export class DynamicFormComponent implements OnInit, OnChanges {
  @Input() config: FormConfig | null = null;
  @Input() fields = signal<FormFieldConfig[]>([]);
  @Input() data: Record<string, unknown> = {};
  @Input() columns = signal(1);
  @Input() layout = signal<'vertical' | 'horizontal' | 'inline'>('vertical');
  @Input() showActions = signal(true);
  @Input() showReset = signal(true);
  @Input() submitLabel = signal('Submit');
  @Input() submitting = signal(false);

  @Output() formSubmit = new EventEmitter<Record<string, unknown>>();
  @Output() formReset = new EventEmitter<void>();
  @Output() valueChange = new EventEmitter<{ field: string; value: unknown }>();

  form: FormGroup = new FormGroup({});
  private fieldOptions = signal<Map<string, unknown[]>>(new Map());

  layoutClass = computed(() => `layout-${this.layout()}`);

  gridColumns = computed(() => {
    const cols = this.columns();
    return `repeat(${cols}, 1fr)`;
  });

  constructor(
    private fb: FormBuilder,
    private lookupService: LookupService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadLookups();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fields'] || changes['config']) {
      this.buildForm();
      this.loadLookups();
    }
    if (changes['data']) {
      this.patchFormValues();
    }
  }

  private buildForm(): void {
    const fieldsArray = this.config?.fields ?? this.fields();
    const group: Record<string, FormControl> = {};

    fieldsArray.forEach((field) => {
      const validators = this.getValidators(field);
      const value = this.data[field.name] ?? field.defaultValue ?? null;
      group[field.name] = new FormControl(
        { value, disabled: field.disabled },
        validators
      );
    });

    this.form = new FormGroup(group);

    // Listen for value changes
    this.form.valueChanges.subscribe((values) => {
      Object.keys(values).forEach((key) => {
        this.valueChange.emit({ field: key, value: values[key] });
      });
    });
  }

  private patchFormValues(): void {
    if (this.form && this.data) {
      this.form.patchValue(this.data, { emitEvent: false });
    }
  }

  private getValidators(field: FormFieldConfig): ValidatorFn[] {
    const validators: ValidatorFn[] = [];

    field.validations?.forEach((validation) => {
      switch (validation.type) {
        case 'required':
          validators.push(Validators.required);
          break;
        case 'minLength':
          validators.push(Validators.minLength(validation.value as number));
          break;
        case 'maxLength':
          validators.push(Validators.maxLength(validation.value as number));
          break;
        case 'min':
          validators.push(Validators.min(validation.value as number));
          break;
        case 'max':
          validators.push(Validators.max(validation.value as number));
          break;
        case 'email':
          validators.push(Validators.email);
          break;
        case 'pattern':
          validators.push(Validators.pattern(validation.value as string));
          break;
      }
    });

    return validators;
  }

  private loadLookups(): void {
    const fieldsArray = this.config?.fields ?? this.fields();

    fieldsArray.forEach((field) => {
      if (field.lookupConfig) {
        this.lookupService
          .getLookup(field.lookupConfig.dataSourceId)
          .subscribe((items) => {
            this.fieldOptions.update((map) => {
              const newMap = new Map(map);
              newMap.set(field.name, items);
              return newMap;
            });
          });
      } else if (field.options) {
        this.fieldOptions.update((map) => {
          const newMap = new Map(map);
          newMap.set(field.name, field.options!);
          return newMap;
        });
      }
    });
  }

  getFieldOptions(field: FormFieldConfig): unknown[] {
    return this.fieldOptions().get(field.name) ?? field.options ?? [];
  }

  isFieldVisible(field: FormFieldConfig): boolean {
    if (field.visible === false) return false;
    if (field.type === 'hidden') return false;

    // Check dependencies
    if (field.dependsOn) {
      for (const dep of field.dependsOn) {
        if (dep.type === 'visibility') {
          const depValue = this.form.get(dep.field)?.value;
          // Simple condition evaluation
          if (!this.evaluateCondition(dep.condition, depValue)) {
            return false;
          }
        }
      }
    }

    return true;
  }

  private evaluateCondition(condition: string, value: unknown): boolean {
    // Simple condition parser: "field === 'value'" or "field !== 'value'"
    try {
      if (condition.includes('===')) {
        const [, expected] = condition.split('===').map((s) => s.trim().replace(/['"]/g, ''));
        return String(value) === expected;
      }
      if (condition.includes('!==')) {
        const [, expected] = condition.split('!==').map((s) => s.trim().replace(/['"]/g, ''));
        return String(value) !== expected;
      }
      if (condition === 'truthy') {
        return !!value;
      }
      if (condition === 'falsy') {
        return !value;
      }
    } catch {
      console.warn('Failed to evaluate condition:', condition);
    }
    return true;
  }

  isRequired(field: FormFieldConfig): boolean {
    return field.validations?.some((v) => v.type === 'required') ?? false;
  }

  hasError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return control ? control.invalid && (control.dirty || control.touched) : false;
  }

  getErrorMessage(field: FormFieldConfig): string {
    const control = this.form.get(field.name);
    if (!control || !control.errors) return '';

    const errors = control.errors;

    if (errors['required']) {
      return field.validations?.find((v) => v.type === 'required')?.message ?? `${field.label} is required`;
    }
    if (errors['minlength']) {
      return field.validations?.find((v) => v.type === 'minLength')?.message ??
        `Minimum length is ${errors['minlength'].requiredLength}`;
    }
    if (errors['maxlength']) {
      return field.validations?.find((v) => v.type === 'maxLength')?.message ??
        `Maximum length is ${errors['maxlength'].requiredLength}`;
    }
    if (errors['min']) {
      return field.validations?.find((v) => v.type === 'min')?.message ??
        `Minimum value is ${errors['min'].min}`;
    }
    if (errors['max']) {
      return field.validations?.find((v) => v.type === 'max')?.message ??
        `Maximum value is ${errors['max'].max}`;
    }
    if (errors['email']) {
      return field.validations?.find((v) => v.type === 'email')?.message ?? 'Invalid email address';
    }
    if (errors['pattern']) {
      return field.validations?.find((v) => v.type === 'pattern')?.message ?? 'Invalid format';
    }

    return 'Invalid value';
  }

  getGridColumn(field: FormFieldConfig): string {
    if (field.grid?.colSpan) {
      return `span ${field.grid.colSpan}`;
    }
    return 'span 1';
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.formSubmit.emit(this.form.getRawValue());
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.markAsTouched();
      });
    }
  }

  onReset(): void {
    this.form.reset();
    this.patchFormValues();
    this.formReset.emit();
  }

  // Public methods for external control
  getValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }

  setValue(data: Record<string, unknown>): void {
    this.form.patchValue(data);
  }

  isValid(): boolean {
    return this.form.valid;
  }

  markAsTouched(): void {
    Object.keys(this.form.controls).forEach((key) => {
      this.form.get(key)?.markAsTouched();
    });
  }

  reset(): void {
    this.onReset();
  }
}
