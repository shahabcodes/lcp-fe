import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CdkDropList,
  CdkDrag,
  CdkDragDrop,
  DragDropModule,
} from '@angular/cdk/drag-drop';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

import {
  ScreenDefinition,
  ComponentNode,
  ComponentType,
  ViewportSize,
} from '../../../models';
import { ComponentRegistry } from '../../../registry/component-registry';
import { DynamicComponentComponent } from '../../../shared/components/dynamic-component/dynamic-component.component';

@Component({
  selector: 'app-designer-canvas',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    ButtonModule,
    TooltipModule,
    DynamicComponentComponent,
  ],
  template: `
    <div class="canvas-wrapper">
      <div class="canvas-frame" [class]="viewportClass()">
        @if (previewMode) {
          <!-- Preview Mode: Render components normally -->
          <div class="preview-container">
            @if (screen?.layout?.root) {
              <app-dynamic-component
                [node]="screen.layout.root"
                [data]="{}"
                [designMode]="false"
              ></app-dynamic-component>
            }
          </div>
        } @else {
          <!-- Design Mode: Render editable components -->
          <div
            class="design-container"
            cdkDropList
            [cdkDropListData]="{ id: 'root', children: screen?.layout?.root?.children || [] }"
            (cdkDropListDropped)="onDrop($event)"
            [cdkDropListConnectedTo]="dropListIds()"
          >
            @if (screen?.layout?.root) {
              <ng-container
                *ngTemplateOutlet="componentTemplate; context: { $implicit: screen.layout.root, depth: 0 }"
              ></ng-container>
            } @else {
              <div class="empty-canvas">
                <i class="pi pi-plus-circle"></i>
                <p>Drag components here to start building</p>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <!-- Component Template (recursive) -->
    <ng-template #componentTemplate let-node let-depth="depth">
      <div
        class="design-component"
        [class.selected]="node.id === selectedComponentId"
        [class.is-container]="isContainer(node.type)"
        [class.is-root]="node.id === 'root'"
        [attr.data-component-id]="node.id"
        [attr.data-component-type]="node.type"
        (click)="onComponentClick($event, node.id)"
      >
        <!-- Component Header (Design Mode) -->
        @if (node.id !== 'root') {
          <div class="component-header" cdkDragHandle>
            <span class="component-label">
              <i [class]="getComponentIcon(node.type)"></i>
              {{ node.name || getComponentLabel(node.type) }}
            </span>
            <div class="component-actions">
              <button
                class="action-btn"
                (click)="onDeleteClick($event, node.id)"
                pTooltip="Delete"
              >
                <i class="pi pi-trash"></i>
              </button>
            </div>
          </div>
        }

        <!-- Component Content -->
        <div class="component-content" [ngStyle]="getComponentStyles(node)">
          @if (isContainer(node.type)) {
            <!-- Container: Show drop zone for children -->
            <div
              class="container-dropzone"
              cdkDropList
              [id]="'droplist-' + node.id"
              [cdkDropListData]="{ id: node.id, children: node.children || [] }"
              (cdkDropListDropped)="onDrop($event)"
              [cdkDropListConnectedTo]="dropListIds()"
            >
              @if (node.children && node.children.length > 0) {
                @for (child of node.children; track child.id; let i = $index) {
                  <div
                    cdkDrag
                    [cdkDragData]="child"
                    class="draggable-component"
                  >
                    <div class="drag-placeholder" *cdkDragPlaceholder></div>
                    <ng-container
                      *ngTemplateOutlet="componentTemplate; context: { $implicit: child, depth: depth + 1 }"
                    ></ng-container>
                  </div>
                }
              } @else {
                <div class="empty-container">
                  <span>Drop components here</span>
                </div>
              }
            </div>
          } @else {
            <!-- Non-container: Show preview -->
            <div class="component-preview">
              <app-dynamic-component
                [node]="node"
                [data]="{}"
                [designMode]="true"
              ></app-dynamic-component>
            </div>
          }
        </div>
      </div>
    </ng-template>
  `,
  styles: [`
    .canvas-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      overflow: auto;
      padding: 1rem;
    }

    .canvas-frame {
      background: #ffffff;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      border-radius: 0.5rem;
      transition: width 0.3s ease;
      min-height: 600px;
    }

    .canvas-frame.viewport-desktop {
      width: 100%;
      max-width: 1200px;
    }

    .canvas-frame.viewport-tablet {
      width: 768px;
    }

    .canvas-frame.viewport-mobile {
      width: 375px;
    }

    .preview-container,
    .design-container {
      min-height: 400px;
      padding: 1rem;
    }

    .empty-canvas {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 300px;
      border: 2px dashed #e2e8f0;
      border-radius: 0.5rem;
      color: #94a3b8;
    }

    .empty-canvas i {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .design-component {
      position: relative;
      border: 1px solid transparent;
      border-radius: 0.25rem;
      transition: all 0.15s ease;
    }

    .design-component:hover {
      border-color: #cbd5e1;
    }

    .design-component.selected {
      border-color: #4f46e5;
      box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.2);
    }

    .design-component.is-root {
      border: none;
    }

    .design-component.is-root > .component-header {
      display: none;
    }

    .component-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.25rem 0.5rem;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      border-radius: 0.25rem 0.25rem 0 0;
      cursor: grab;
    }

    .component-header:active {
      cursor: grabbing;
    }

    .component-label {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      color: #64748b;
    }

    .component-label i {
      font-size: 0.75rem;
    }

    .component-actions {
      display: flex;
      gap: 0.25rem;
      opacity: 0;
      transition: opacity 0.15s;
    }

    .design-component:hover .component-actions,
    .design-component.selected .component-actions {
      opacity: 1;
    }

    .action-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.5rem;
      height: 1.5rem;
      border: none;
      background: transparent;
      border-radius: 0.25rem;
      cursor: pointer;
      color: #64748b;
    }

    .action-btn:hover {
      background: #fee2e2;
      color: #ef4444;
    }

    .component-content {
      padding: 0.5rem;
    }

    .container-dropzone {
      min-height: 50px;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .empty-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 50px;
      border: 1px dashed #e2e8f0;
      border-radius: 0.25rem;
      color: #94a3b8;
      font-size: 0.75rem;
    }

    .draggable-component {
      position: relative;
    }

    .drag-placeholder {
      background: #dbeafe;
      border: 2px dashed #3b82f6;
      border-radius: 0.25rem;
      min-height: 40px;
    }

    .component-preview {
      pointer-events: none;
    }

    :host ::ng-deep .cdk-drag-preview {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border-radius: 0.25rem;
      background: #ffffff;
    }

    :host ::ng-deep .cdk-drag-animating {
      transition: transform 200ms ease-out;
    }

    :host ::ng-deep .cdk-drop-list-dragging .draggable-component:not(.cdk-drag-placeholder) {
      transition: transform 200ms ease-out;
    }
  `],
})
export class DesignerCanvasComponent {
  @Input() screen: ScreenDefinition | null = null;
  @Input() selectedComponentId: string | null = null;
  @Input() viewport: ViewportSize = 'desktop';
  @Input() previewMode = false;

  @Output() componentSelect = new EventEmitter<string | null>();
  @Output() componentDrop = new EventEmitter<{
    parentId: string;
    type: ComponentType;
    index: number;
  }>();
  @Output() componentMove = new EventEmitter<{
    componentId: string;
    newParentId: string;
    newIndex: number;
  }>();
  @Output() componentDelete = new EventEmitter<string>();

  viewportClass = computed(() => `viewport-${this.viewport}`);

  dropListIds = computed(() => {
    const ids: string[] = ['cdk-drop-list-0'];
    if (this.screen?.layout?.root) {
      this.collectDropListIds(this.screen.layout.root, ids);
    }
    return ids;
  });

  constructor(private registry: ComponentRegistry) {}

  private collectDropListIds(node: ComponentNode, ids: string[]): void {
    if (this.isContainer(node.type)) {
      ids.push('droplist-' + node.id);
      if (node.children) {
        node.children.forEach((child) => this.collectDropListIds(child, ids));
      }
    }
  }

  isContainer(type: ComponentType): boolean {
    return this.registry.isContainer(type);
  }

  getComponentIcon(type: ComponentType): string {
    return this.registry.get(type)?.icon ?? 'pi pi-box';
  }

  getComponentLabel(type: ComponentType): string {
    return this.registry.get(type)?.label ?? type;
  }

  getComponentStyles(node: ComponentNode): Record<string, string> {
    if (node.type === 'row') {
      return {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: (node.props['gap'] as string) || '0.5rem',
      };
    }
    if (node.type === 'column') {
      const span = (node.props['span'] as number) || 12;
      return {
        flex: `0 0 ${(span / 12) * 100}%`,
        maxWidth: `${(span / 12) * 100}%`,
      };
    }
    return {};
  }

  onComponentClick(event: Event, id: string): void {
    event.stopPropagation();
    this.componentSelect.emit(id);
  }

  onDeleteClick(event: Event, id: string): void {
    event.stopPropagation();
    this.componentDelete.emit(id);
  }

  onDrop(event: CdkDragDrop<{ id: string; children: ComponentNode[] }>): void {
    const dragData = event.item.data;

    // Check if this is a new component from palette or existing component move
    if (typeof dragData === 'string') {
      // New component from palette
      const type = dragData as ComponentType;
      const parentId = event.container.data.id;
      const index = event.currentIndex;

      this.componentDrop.emit({ parentId, type, index });
    } else if (dragData && typeof dragData === 'object' && 'id' in dragData) {
      // Existing component move
      const component = dragData as ComponentNode;

      if (event.previousContainer === event.container) {
        // Move within same container
        const children = event.container.data.children;
        const fromIndex = event.previousIndex;
        const toIndex = event.currentIndex;

        if (fromIndex !== toIndex) {
          this.componentMove.emit({
            componentId: component.id,
            newParentId: event.container.data.id,
            newIndex: toIndex,
          });
        }
      } else {
        // Move to different container
        this.componentMove.emit({
          componentId: component.id,
          newParentId: event.container.data.id,
          newIndex: event.currentIndex,
        });
      }
    }
  }
}
