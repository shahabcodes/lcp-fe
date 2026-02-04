import {
  Component,
  OnInit,
  signal,
  computed,
  effect,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CdkDragDrop,
  CdkDropList,
  CdkDrag,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { SplitterModule } from 'primeng/splitter';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import {
  ScreenDefinition,
  ComponentNode,
  ComponentType,
  ViewportSize,
} from '../../../models';
import { MetadataService } from '../../../core/services/metadata.service';
import { ComponentRegistry } from '../../../registry/component-registry';
import { PaletteComponent } from '../component-palette/palette.component';
import { PropertyPanelComponent } from '../property-panel/property-panel.component';
import { DesignerCanvasComponent } from '../designer-canvas/designer-canvas.component';

@Component({
  selector: 'app-designer',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    ButtonModule,
    ToolbarModule,
    SplitterModule,
    TooltipModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    ToastModule,
    PaletteComponent,
    PropertyPanelComponent,
    DesignerCanvasComponent,
  ],
  providers: [MessageService],
  template: `
    <div class="designer-container">
      <!-- Toolbar -->
      <div class="designer-toolbar">
        <div class="toolbar-left">
          <p-button
            icon="pi pi-arrow-left"
            severity="secondary"
            [text]="true"
            (onClick)="goBack()"
            pTooltip="Back to screens"
          ></p-button>
          <span class="screen-name">{{ screen()?.name || 'New Screen' }}</span>
          @if (isDirty()) {
            <span class="unsaved-indicator">*</span>
          }
        </div>

        <div class="toolbar-center">
          <div class="viewport-selector">
            <p-button
              icon="pi pi-desktop"
              [severity]="viewport() === 'desktop' ? 'primary' : 'secondary'"
              [text]="viewport() !== 'desktop'"
              (onClick)="setViewport('desktop')"
              pTooltip="Desktop"
            ></p-button>
            <p-button
              icon="pi pi-tablet"
              [severity]="viewport() === 'tablet' ? 'primary' : 'secondary'"
              [text]="viewport() !== 'tablet'"
              (onClick)="setViewport('tablet')"
              pTooltip="Tablet"
            ></p-button>
            <p-button
              icon="pi pi-mobile"
              [severity]="viewport() === 'mobile' ? 'primary' : 'secondary'"
              [text]="viewport() !== 'mobile'"
              (onClick)="setViewport('mobile')"
              pTooltip="Mobile"
            ></p-button>
          </div>
        </div>

        <div class="toolbar-right">
          <p-button
            icon="pi pi-undo"
            severity="secondary"
            [text]="true"
            [disabled]="!canUndo()"
            (onClick)="undo()"
            pTooltip="Undo"
          ></p-button>
          <p-button
            icon="pi pi-refresh"
            severity="secondary"
            [text]="true"
            [disabled]="!canRedo()"
            (onClick)="redo()"
            pTooltip="Redo"
          ></p-button>
          <div class="toolbar-divider"></div>
          <p-button
            icon="pi pi-eye"
            severity="secondary"
            [outlined]="!previewMode()"
            (onClick)="togglePreview()"
            pTooltip="Preview"
          ></p-button>
          <p-button
            icon="pi pi-save"
            label="Save"
            [loading]="saving()"
            [disabled]="!isDirty()"
            (onClick)="save()"
          ></p-button>
        </div>
      </div>

      <!-- Main Content -->
      <div class="designer-content">
        <p-splitter [panelSizes]="[20, 60, 20]" styleClass="designer-splitter">
          <!-- Left Panel: Component Palette -->
          <ng-template pTemplate>
            <div class="panel-container palette-panel">
              <app-palette
                (componentDrag)="onComponentDrag($event)"
              ></app-palette>
            </div>
          </ng-template>

          <!-- Center: Design Canvas -->
          <ng-template pTemplate>
            <div class="panel-container canvas-panel">
              <app-designer-canvas
                [screen]="screen()"
                [selectedComponentId]="selectedComponentId()"
                [viewport]="viewport()"
                [previewMode]="previewMode()"
                (componentSelect)="selectComponent($event)"
                (componentDrop)="onCanvasDrop($event)"
                (componentMove)="onComponentMove($event)"
                (componentDelete)="deleteComponent($event)"
              ></app-designer-canvas>
            </div>
          </ng-template>

          <!-- Right Panel: Property Editor -->
          <ng-template pTemplate>
            <div class="panel-container properties-panel">
              <app-property-panel
                [component]="selectedComponent()"
                (propertyChange)="onPropertyChange($event)"
                (deleteComponent)="deleteComponent($event)"
              ></app-property-panel>
            </div>
          </ng-template>
        </p-splitter>
      </div>
    </div>

    <p-toast></p-toast>
  `,
  styles: [`
    .designer-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: #f1f5f9;
    }

    .designer-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
    }

    .toolbar-left,
    .toolbar-center,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .screen-name {
      font-weight: 600;
      font-size: 1.125rem;
      color: #1e293b;
    }

    .unsaved-indicator {
      color: #f59e0b;
      font-size: 1.5rem;
      margin-left: 0.25rem;
    }

    .viewport-selector {
      display: flex;
      background: #f1f5f9;
      border-radius: 0.5rem;
      padding: 0.25rem;
    }

    .toolbar-divider {
      width: 1px;
      height: 24px;
      background: #e2e8f0;
      margin: 0 0.5rem;
    }

    .designer-content {
      flex: 1;
      overflow: hidden;
    }

    :host ::ng-deep .designer-splitter {
      height: 100%;
      border: none;
    }

    :host ::ng-deep .designer-splitter .p-splitter-panel {
      overflow: hidden;
    }

    .panel-container {
      height: 100%;
      overflow: auto;
    }

    .palette-panel {
      background: #ffffff;
      border-right: 1px solid #e2e8f0;
    }

    .canvas-panel {
      background: #f8fafc;
      display: flex;
      justify-content: center;
      padding: 1rem;
    }

    .properties-panel {
      background: #ffffff;
      border-left: 1px solid #e2e8f0;
    }
  `],
})
export class DesignerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private metadataService = inject(MetadataService);
  private registry = inject(ComponentRegistry);
  private messageService = inject(MessageService);

  // State
  screen = signal<ScreenDefinition | null>(null);
  selectedComponentId = signal<string | null>(null);
  viewport = signal<ViewportSize>('desktop');
  previewMode = signal(false);
  isDirty = signal(false);
  saving = signal(false);

  // History for undo/redo
  private undoStack = signal<ScreenDefinition[]>([]);
  private redoStack = signal<ScreenDefinition[]>([]);

  // Computed
  selectedComponent = computed(() => {
    const screenData = this.screen();
    const id = this.selectedComponentId();
    if (!screenData || !id) return null;
    return this.findComponentById(screenData.layout.root, id);
  });

  canUndo = computed(() => this.undoStack().length > 0);
  canRedo = computed(() => this.redoStack().length > 0);

  ngOnInit(): void {
    const screenId = this.route.snapshot.paramMap.get('screenId');
    if (screenId && screenId !== 'new') {
      this.loadScreen(screenId);
    } else {
      this.createNewScreen();
    }
  }

  private loadScreen(id: string): void {
    this.metadataService.getScreen(id).subscribe((screen) => {
      if (screen) {
        this.screen.set(screen);
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Screen not found',
        });
        this.router.navigate(['/builder']);
      }
    });
  }

  private createNewScreen(): void {
    const newScreen: ScreenDefinition = {
      id: '',
      name: 'New Screen',
      slug: 'new-screen',
      type: 'custom',
      moduleId: 'mod-1',
      layout: {
        root: {
          id: 'root',
          type: 'container',
          name: 'Root Container',
          props: { direction: 'column', gap: '1rem', padding: '1rem' },
          bindings: [],
          validations: [],
          visibility: { type: 'always' },
          styles: { minHeight: '400px' },
          events: [],
          children: [],
        },
      },
      styles: {},
      permissions: {
        viewRoles: [],
        componentPermissions: {},
        actionPermissions: {},
      },
      rules: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      version: 1,
      isPublished: false,
    };
    this.screen.set(newScreen);
  }

  private findComponentById(
    node: ComponentNode,
    id: string
  ): ComponentNode | null {
    if (node.id === id) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = this.findComponentById(child, id);
        if (found) return found;
      }
    }
    return null;
  }

  private saveToHistory(): void {
    const current = this.screen();
    if (current) {
      this.undoStack.update((stack) => [
        ...stack.slice(-19),
        JSON.parse(JSON.stringify(current)),
      ]);
      this.redoStack.set([]);
    }
  }

  selectComponent(id: string | null): void {
    this.selectedComponentId.set(id);
  }

  setViewport(viewport: ViewportSize): void {
    this.viewport.set(viewport);
  }

  togglePreview(): void {
    this.previewMode.update((v) => !v);
    if (this.previewMode()) {
      this.selectedComponentId.set(null);
    }
  }

  onComponentDrag(type: ComponentType): void {
    // Handle drag start from palette
  }

  onCanvasDrop(event: { parentId: string; type: ComponentType; index: number }): void {
    this.saveToHistory();

    const { parentId, type, index } = event;
    const currentScreen = this.screen();
    if (!currentScreen) return;

    const definition = this.registry.get(type);
    if (!definition) return;

    const newComponent: ComponentNode = {
      id: `comp-${Date.now()}`,
      type,
      name: definition.label,
      props: { ...definition.defaultProps },
      bindings: [],
      validations: [],
      visibility: { type: 'always' },
      styles: { ...definition.defaultStyles },
      events: [],
      children: definition.allowChildren ? [] : undefined,
    };

    const updatedScreen = JSON.parse(JSON.stringify(currentScreen));
    const parent = this.findComponentById(updatedScreen.layout.root, parentId);

    if (parent && parent.children) {
      parent.children.splice(index, 0, newComponent);
      this.screen.set(updatedScreen);
      this.isDirty.set(true);
      this.selectedComponentId.set(newComponent.id);
    }
  }

  onComponentMove(event: {
    componentId: string;
    newParentId: string;
    newIndex: number;
  }): void {
    this.saveToHistory();

    const { componentId, newParentId, newIndex } = event;
    const currentScreen = this.screen();
    if (!currentScreen) return;

    const updatedScreen = JSON.parse(JSON.stringify(currentScreen));

    // Find and remove component from current parent
    const component = this.removeComponentById(
      updatedScreen.layout.root,
      componentId
    );
    if (!component) return;

    // Add to new parent
    const newParent = this.findComponentById(
      updatedScreen.layout.root,
      newParentId
    );
    if (newParent && newParent.children) {
      newParent.children.splice(newIndex, 0, component);
      this.screen.set(updatedScreen);
      this.isDirty.set(true);
    }
  }

  private removeComponentById(
    node: ComponentNode,
    id: string
  ): ComponentNode | null {
    if (node.children) {
      const index = node.children.findIndex((c) => c.id === id);
      if (index !== -1) {
        return node.children.splice(index, 1)[0];
      }
      for (const child of node.children) {
        const removed = this.removeComponentById(child, id);
        if (removed) return removed;
      }
    }
    return null;
  }

  deleteComponent(id: string): void {
    if (id === 'root') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Cannot delete root container',
      });
      return;
    }

    this.saveToHistory();

    const currentScreen = this.screen();
    if (!currentScreen) return;

    const updatedScreen = JSON.parse(JSON.stringify(currentScreen));
    this.removeComponentById(updatedScreen.layout.root, id);
    this.screen.set(updatedScreen);
    this.isDirty.set(true);
    this.selectedComponentId.set(null);
  }

  onPropertyChange(event: { property: string; value: unknown }): void {
    const id = this.selectedComponentId();
    const currentScreen = this.screen();
    if (!id || !currentScreen) return;

    this.saveToHistory();

    const updatedScreen = JSON.parse(JSON.stringify(currentScreen));
    const component = this.findComponentById(updatedScreen.layout.root, id);

    if (component) {
      if (event.property.startsWith('styles.')) {
        const styleProp = event.property.replace('styles.', '');
        component.styles = component.styles || {};
        (component.styles as Record<string, unknown>)[styleProp] = event.value;
      } else if (event.property === 'name') {
        component.name = event.value as string;
      } else {
        component.props[event.property] = event.value;
      }

      this.screen.set(updatedScreen);
      this.isDirty.set(true);
    }
  }

  undo(): void {
    const stack = this.undoStack();
    if (stack.length === 0) return;

    const current = this.screen();
    if (current) {
      this.redoStack.update((s) => [...s, JSON.parse(JSON.stringify(current))]);
    }

    const previous = stack[stack.length - 1];
    this.undoStack.update((s) => s.slice(0, -1));
    this.screen.set(previous);
    this.isDirty.set(true);
  }

  redo(): void {
    const stack = this.redoStack();
    if (stack.length === 0) return;

    const current = this.screen();
    if (current) {
      this.undoStack.update((s) => [...s, JSON.parse(JSON.stringify(current))]);
    }

    const next = stack[stack.length - 1];
    this.redoStack.update((s) => s.slice(0, -1));
    this.screen.set(next);
    this.isDirty.set(true);
  }

  save(): void {
    const currentScreen = this.screen();
    if (!currentScreen) return;

    this.saving.set(true);

    if (currentScreen.id) {
      this.metadataService.saveScreen(currentScreen).subscribe({
        next: (saved) => {
          this.screen.set(saved);
          this.isDirty.set(false);
          this.saving.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Saved',
            detail: 'Screen saved successfully',
          });
        },
        error: () => {
          this.saving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to save screen',
          });
        },
      });
    } else {
      this.metadataService.createScreen(currentScreen).subscribe({
        next: (created) => {
          this.screen.set(created);
          this.isDirty.set(false);
          this.saving.set(false);
          this.router.navigate(['/builder', created.id]);
          this.messageService.add({
            severity: 'success',
            summary: 'Created',
            detail: 'Screen created successfully',
          });
        },
        error: () => {
          this.saving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to create screen',
          });
        },
      });
    }
  }

  goBack(): void {
    if (this.isDirty()) {
      // Could show confirmation dialog
    }
    this.router.navigate(['/builder']);
  }
}
