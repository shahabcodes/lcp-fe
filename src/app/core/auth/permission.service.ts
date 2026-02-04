import { Injectable, computed } from '@angular/core';
import { AuthService } from './auth.service';
import { Permission, ActionType, PermissionCheckResult, ScreenPermissions } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  private readonly userPermissions = computed(() => this.authService.permissions());
  private readonly userRoles = computed(() => this.authService.roles());

  constructor(private authService: AuthService) {}

  /**
   * Check if user has permission for module.action
   * Format: "Module.Action" e.g., "Orders.Create"
   */
  hasPermission(permissionString: string): boolean {
    const [module, action] = permissionString.split('.');
    if (!module || !action) {
      console.warn(`Invalid permission format: ${permissionString}. Expected "Module.Action"`);
      return false;
    }
    return this.canPerformAction(module, action as ActionType);
  }

  /**
   * Check if user can perform an action on a module
   */
  canPerformAction(module: string, action: ActionType): boolean {
    const permissions = this.userPermissions();
    return permissions.some(
      (p) =>
        p.module.toLowerCase() === module.toLowerCase() &&
        p.actions.includes(action)
    );
  }

  /**
   * Check if user has any of the specified permissions
   */
  hasAnyPermission(permissionStrings: string[]): boolean {
    return permissionStrings.some((p) => this.hasPermission(p));
  }

  /**
   * Check if user has all of the specified permissions
   */
  hasAllPermissions(permissionStrings: string[]): boolean {
    return permissionStrings.every((p) => this.hasPermission(p));
  }

  /**
   * Get all actions user can perform on a module
   */
  getModuleActions(module: string): ActionType[] {
    const permissions = this.userPermissions();
    const modulePermissions = permissions.filter(
      (p) => p.module.toLowerCase() === module.toLowerCase()
    );
    const actions = new Set<ActionType>();
    modulePermissions.forEach((p) => p.actions.forEach((a) => actions.add(a)));
    return Array.from(actions);
  }

  /**
   * Check if user can view a module
   */
  canView(module: string): boolean {
    return this.canPerformAction(module, 'View');
  }

  /**
   * Check if user can create in a module
   */
  canCreate(module: string): boolean {
    return this.canPerformAction(module, 'Create');
  }

  /**
   * Check if user can update in a module
   */
  canUpdate(module: string): boolean {
    return this.canPerformAction(module, 'Update');
  }

  /**
   * Check if user can delete in a module
   */
  canDelete(module: string): boolean {
    return this.canPerformAction(module, 'Delete');
  }

  /**
   * Check if user can export from a module
   */
  canExport(module: string): boolean {
    return this.canPerformAction(module, 'Export');
  }

  /**
   * Get all modules user has access to
   */
  getAccessibleModules(): string[] {
    const permissions = this.userPermissions();
    return [...new Set(permissions.map((p) => p.module))];
  }

  /**
   * Check component visibility based on screen permissions
   */
  isComponentVisible(
    componentId: string,
    screenPermissions: ScreenPermissions
  ): boolean {
    const componentPermission = screenPermissions.componentPermissions[componentId];
    if (!componentPermission) {
      return true; // No restrictions, visible to all
    }

    const visibleTo = componentPermission.visibleTo;
    if (visibleTo.length === 0) {
      return true; // Empty array means visible to all
    }

    return this.userRoles().some((role) => visibleTo.includes(role));
  }

  /**
   * Check if component is enabled for current user
   */
  isComponentEnabled(
    componentId: string,
    screenPermissions: ScreenPermissions
  ): boolean {
    const componentPermission = screenPermissions.componentPermissions[componentId];
    if (!componentPermission) {
      return true;
    }

    const enabledFor = componentPermission.enabledFor;
    if (enabledFor.length === 0) {
      return true;
    }

    return this.userRoles().some((role) => enabledFor.includes(role));
  }

  /**
   * Check if user can execute an action on a screen
   */
  canExecuteAction(
    actionName: string,
    screenPermissions: ScreenPermissions
  ): boolean {
    const allowedRoles = screenPermissions.actionPermissions[actionName];
    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    return this.userRoles().some((role) => allowedRoles.includes(role));
  }

  /**
   * Check if user can view a screen
   */
  canViewScreen(screenPermissions: ScreenPermissions): boolean {
    const viewRoles = screenPermissions.viewRoles;
    if (viewRoles.length === 0) {
      return true;
    }

    return this.userRoles().some((role) => viewRoles.includes(role));
  }

  /**
   * Get detailed permission check result
   */
  checkPermission(permissionString: string): PermissionCheckResult {
    const [module, action] = permissionString.split('.');
    const hasPermission = this.hasPermission(permissionString);

    if (hasPermission) {
      return { hasPermission: true };
    }

    // Find which roles have this permission for the error message
    const requiredRoles = this.getRolesWithPermission(module, action as ActionType);

    return {
      hasPermission: false,
      reason: `Missing permission: ${permissionString}`,
      requiredRoles,
      userRoles: this.userRoles(),
    };
  }

  /**
   * Get roles that have a specific permission (for error messages)
   */
  private getRolesWithPermission(module: string, action: ActionType): string[] {
    // This would normally query all permissions, but for now return common roles
    const allRolePermissions: Record<string, Permission[]> = {
      Admin: [
        { id: '1', role: 'Admin', module, actions: [action] },
      ],
    };

    return Object.keys(allRolePermissions).filter((role) =>
      allRolePermissions[role].some(
        (p) => p.module === module && p.actions.includes(action)
      )
    );
  }
}
