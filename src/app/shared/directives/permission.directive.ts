import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  OnInit,
  OnDestroy,
  effect,
} from '@angular/core';
import { PermissionService } from '../../core/auth/permission.service';

/**
 * Permission Directive
 * Controls element visibility based on user permissions
 *
 * Usage:
 * ```html
 * <button *hasPermission="'Orders.Create'">Create Order</button>
 * <div *hasPermission="['Orders.View', 'Orders.Update']">...</div>
 * <span *hasPermission="'Products.Delete'; else noAccess">Delete</span>
 * ```
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true,
})
export class HasPermissionDirective implements OnInit, OnDestroy {
  private permissions: string | string[] = [];
  private requireAll = false;
  private isVisible = false;
  private elseTemplateRef: TemplateRef<unknown> | null = null;

  @Input()
  set hasPermission(value: string | string[]) {
    this.permissions = value;
    this.updateView();
  }

  @Input()
  set hasPermissionElse(templateRef: TemplateRef<unknown>) {
    this.elseTemplateRef = templateRef;
    this.updateView();
  }

  @Input()
  set hasPermissionRequireAll(value: boolean) {
    this.requireAll = value;
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef,
    private permissionService: PermissionService
  ) {
    // React to permission changes
    effect(() => {
      // Access permissions signal to track changes
      this.permissionService.hasPermission('');
      this.updateView();
    });
  }

  ngOnInit(): void {
    this.updateView();
  }

  ngOnDestroy(): void {
    this.viewContainer.clear();
  }

  private updateView(): void {
    const hasAccess = this.checkPermission();

    if (hasAccess && !this.isVisible) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } else if (!hasAccess && this.isVisible) {
      this.viewContainer.clear();
      if (this.elseTemplateRef) {
        this.viewContainer.createEmbeddedView(this.elseTemplateRef);
      }
      this.isVisible = false;
    } else if (!hasAccess && !this.isVisible && this.elseTemplateRef) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.elseTemplateRef);
    }
  }

  private checkPermission(): boolean {
    if (!this.permissions || (Array.isArray(this.permissions) && this.permissions.length === 0)) {
      return true;
    }

    const permissionArray = Array.isArray(this.permissions)
      ? this.permissions
      : [this.permissions];

    if (this.requireAll) {
      return this.permissionService.hasAllPermissions(permissionArray);
    }

    return this.permissionService.hasAnyPermission(permissionArray);
  }
}

/**
 * Role Directive
 * Controls element visibility based on user roles
 *
 * Usage:
 * ```html
 * <button *hasRole="'Admin'">Admin Only</button>
 * <div *hasRole="['Admin', 'Manager']">...</div>
 * ```
 */
@Directive({
  selector: '[hasRole]',
  standalone: true,
})
export class HasRoleDirective implements OnInit, OnDestroy {
  private roles: string | string[] = [];
  private requireAll = false;
  private isVisible = false;
  private elseTemplateRef: TemplateRef<unknown> | null = null;

  @Input()
  set hasRole(value: string | string[]) {
    this.roles = value;
    this.updateView();
  }

  @Input()
  set hasRoleElse(templateRef: TemplateRef<unknown>) {
    this.elseTemplateRef = templateRef;
    this.updateView();
  }

  @Input()
  set hasRoleRequireAll(value: boolean) {
    this.requireAll = value;
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<unknown>,
    private viewContainer: ViewContainerRef,
    private permissionService: PermissionService
  ) {}

  ngOnInit(): void {
    this.updateView();
  }

  ngOnDestroy(): void {
    this.viewContainer.clear();
  }

  private updateView(): void {
    const hasAccess = this.checkRole();

    if (hasAccess && !this.isVisible) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } else if (!hasAccess) {
      this.viewContainer.clear();
      if (this.elseTemplateRef) {
        this.viewContainer.createEmbeddedView(this.elseTemplateRef);
      }
      this.isVisible = false;
    }
  }

  private checkRole(): boolean {
    if (!this.roles || (Array.isArray(this.roles) && this.roles.length === 0)) {
      return true;
    }

    const roleArray = Array.isArray(this.roles) ? this.roles : [this.roles];

    // Import AuthService to check roles
    // For now, we'll use a workaround through PermissionService
    return roleArray.some((role) =>
      this.permissionService.hasPermission(`${role}.View`)
    );
  }
}
