import { Component, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDrag, DragDropModule } from '@angular/cdk/drag-drop';
import { InputTextModule } from 'primeng/inputtext';
import { AccordionModule } from 'primeng/accordion';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { ComponentType, ComponentCategory, ComponentDefinition } from '../../../models';
import { ComponentRegistry } from '../../../registry/component-registry';

@Component({
  selector: 'app-palette',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    InputTextModule,
    AccordionModule,
    TooltipModule,
    IconFieldModule,
    InputIconModule,
  ],
  template: `
    <div class="palette-container">
      <div class="palette-header">
        <h3>Components</h3>
      </div>

      <div class="palette-search">
        <p-iconfield>
          <p-inputicon styleClass="pi pi-search"></p-inputicon>
          <input
            pInputText
            type="text"
            placeholder="Search components..."
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearch($event)"
          />
        </p-iconfield>
      </div>

      <div class="palette-content">
        @if (searchQuery) {
          <!-- Flat list when searching -->
          <div class="component-grid">
            @for (component of filteredComponents(); track component.type) {
              <div
                class="component-item"
                cdkDrag
                [cdkDragData]="component.type"
                (cdkDragStarted)="onDragStart(component.type)"
                (cdkDragEnded)="onDragEnd()"
                [pTooltip]="component.description"
                tooltipPosition="right"
              >
                <div class="drag-placeholder" *cdkDragPlaceholder></div>
                <i [class]="component.icon"></i>
                <span>{{ component.label }}</span>
              </div>
            }
          </div>
        } @else {
          <!-- Categorized accordion -->
          <p-accordion [multiple]="true" [activeIndex]="expandedCategories()">
            @for (category of categories(); track category) {
              <p-accordion-panel>
                <ng-template pTemplate="header">
                  <span class="category-header">
                    {{ getCategoryLabel(category) }}
                    <span class="component-count">{{ getComponentCount(category) }}</span>
                  </span>
                </ng-template>
                <ng-template pTemplate="content">
                  <div class="component-grid">
                    @for (component of getComponentsByCategory(category); track component.type) {
                      <div
                        class="component-item"
                        cdkDrag
                        [cdkDragData]="component.type"
                        (cdkDragStarted)="onDragStart(component.type)"
                        (cdkDragEnded)="onDragEnd()"
                        [pTooltip]="component.description"
                        tooltipPosition="right"
                      >
                        <div class="drag-placeholder" *cdkDragPlaceholder>
                          <i [class]="component.icon"></i>
                          <span>{{ component.label }}</span>
                        </div>
                        <i [class]="component.icon"></i>
                        <span>{{ component.label }}</span>
                      </div>
                    }
                  </div>
                </ng-template>
              </p-accordion-panel>
            }
          </p-accordion>
        }
      </div>
    </div>
  `,
  styles: [`
    .palette-container {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .palette-header {
      padding: 1rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .palette-header h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #1e293b;
    }

    .palette-search {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .palette-search input {
      width: 100%;
    }

    .palette-content {
      flex: 1;
      overflow-y: auto;
      padding: 0.5rem;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .component-count {
      background: #e2e8f0;
      color: #64748b;
      font-size: 0.75rem;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
    }

    .component-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
      padding: 0.5rem;
    }

    .component-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 0.75rem 0.5rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      cursor: grab;
      transition: all 0.2s;
      text-align: center;
    }

    .component-item:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
      transform: translateY(-2px);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .component-item:active {
      cursor: grabbing;
    }

    .component-item i {
      font-size: 1.25rem;
      color: #4f46e5;
    }

    .component-item span {
      font-size: 0.75rem;
      color: #475569;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    .drag-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 0.75rem 0.5rem;
      background: #dbeafe;
      border: 2px dashed #3b82f6;
      border-radius: 0.5rem;
      min-width: 80px;
    }

    .drag-placeholder i {
      font-size: 1.25rem;
      color: #3b82f6;
    }

    .drag-placeholder span {
      font-size: 0.75rem;
      color: #3b82f6;
    }

    :host ::ng-deep .cdk-drag-preview {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 0.75rem 0.5rem;
      background: #ffffff;
      border: 2px solid #4f46e5;
      border-radius: 0.5rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 1000;
    }

    :host ::ng-deep .cdk-drag-animating {
      transition: transform 200ms ease-out;
    }

    :host ::ng-deep .p-accordion-content {
      padding: 0;
    }
  `],
})
export class PaletteComponent {
  @Output() componentDrag = new EventEmitter<ComponentType>();

  searchQuery = '';
  private searchSignal = signal('');

  categories = signal<ComponentCategory[]>([]);
  expandedCategories = signal<number[]>([0, 1, 2]);

  filteredComponents = computed(() => {
    const query = this.searchSignal().toLowerCase();
    if (!query) return [];

    return this.registry.getAll().filter(
      (c) =>
        c.label.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.type.toLowerCase().includes(query)
    );
  });

  constructor(private registry: ComponentRegistry) {
    this.categories.set(this.registry.getCategories());
  }

  onSearch(query: string): void {
    this.searchSignal.set(query);
  }

  getCategoryLabel(category: ComponentCategory): string {
    return this.registry.getCategoryLabel(category);
  }

  getComponentsByCategory(category: ComponentCategory): ComponentDefinition[] {
    return this.registry.getByCategory(category);
  }

  getComponentCount(category: ComponentCategory): number {
    return this.registry.getByCategory(category).length;
  }

  onDragStart(type: ComponentType): void {
    this.componentDrag.emit(type);
  }

  onDragEnd(): void {
    // Could emit drag end event
  }
}
