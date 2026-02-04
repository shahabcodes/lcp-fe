import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';

/**
 * Visibility Directive
 * Controls element visibility based on conditions
 *
 * Usage:
 * ```html
 * <div *visibility="condition">Shown when condition is true</div>
 * <div *visibility="!loading; else loadingTpl">Content</div>
 * ```
 */
@Directive({
  selector: '[visibility]',
  standalone: true,
})
export class VisibilityDirective implements OnInit, OnChanges {
  private condition = true;
  private isVisible = false;
  private elseTemplateRef: TemplateRef<unknown> | null = null;

  @Input()
  set visibility(value: boolean) {
    this.condition = value;
    this.updateView();
  }

  @Input()
  set visibilityElse(templateRef: TemplateRef<unknown>) {
    this.elseTemplateRef = templateRef;
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef
  ) {}

  ngOnInit(): void {
    this.updateView();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visibility']) {
      this.updateView();
    }
  }

  private updateView(): void {
    if (this.condition) {
      if (!this.isVisible) {
        this.viewContainer.clear();
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.isVisible = true;
      }
    } else {
      this.viewContainer.clear();
      if (this.elseTemplateRef) {
        this.viewContainer.createEmbeddedView(this.elseTemplateRef);
      }
      this.isVisible = false;
    }
  }
}

/**
 * Show If Directive
 * Similar to ngIf but with animation support hooks
 *
 * Usage:
 * ```html
 * <div *showIf="isOpen">Animated content</div>
 * ```
 */
@Directive({
  selector: '[showIf]',
  standalone: true,
})
export class ShowIfDirective implements OnChanges {
  private hasView = false;

  @Input() showIf = false;

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef
  ) {}

  ngOnChanges(): void {
    if (this.showIf && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!this.showIf && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}

/**
 * Hide Directive
 * Hides element without removing from DOM (uses CSS display: none)
 *
 * Usage:
 * ```html
 * <div [hide]="isHidden">Hidden content</div>
 * ```
 */
@Directive({
  selector: '[hide]',
  standalone: true,
  host: {
    '[style.display]': 'hidden ? "none" : null',
  },
})
export class HideDirective {
  hidden = false;

  @Input()
  set hide(value: boolean) {
    this.hidden = value;
  }
}

/**
 * Disabled Directive
 * Disables interactive elements based on condition
 *
 * Usage:
 * ```html
 * <button [disabledWhen]="!isValid">Submit</button>
 * <input [disabledWhen]="isReadOnly" />
 * ```
 */
@Directive({
  selector: '[disabledWhen]',
  standalone: true,
  host: {
    '[attr.disabled]': 'isDisabled ? "" : null',
    '[class.disabled]': 'isDisabled',
    '[style.pointer-events]': 'isDisabled ? "none" : null',
    '[style.opacity]': 'isDisabled ? "0.6" : null',
  },
})
export class DisabledWhenDirective {
  isDisabled = false;

  @Input()
  set disabledWhen(value: boolean) {
    this.isDisabled = value;
  }
}

/**
 * Read Only Directive
 * Makes form elements read-only
 *
 * Usage:
 * ```html
 * <input [readonlyWhen]="!canEdit" />
 * ```
 */
@Directive({
  selector: '[readonlyWhen]',
  standalone: true,
  host: {
    '[attr.readonly]': 'isReadOnly ? "" : null',
    '[class.readonly]': 'isReadOnly',
  },
})
export class ReadOnlyWhenDirective {
  isReadOnly = false;

  @Input()
  set readonlyWhen(value: boolean) {
    this.isReadOnly = value;
  }
}
