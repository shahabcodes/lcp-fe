/**
 * Permission Model Definitions
 * Defines role-based access control structures
 */

export type ActionType =
  | 'View'
  | 'Create'
  | 'Update'
  | 'Delete'
  | 'Export'
  | 'Import'
  | 'Approve'
  | 'Reject'
  | 'Print'
  | 'Custom';

export interface Permission {
  id: string;
  role: string;
  module: string;
  actions: ActionType[];
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatar?: string;
  roles: string[];
  isActive: boolean;
  lastLogin?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  dateFormat: string;
  timeFormat: string;
  timezone: string;
  pageSize: number;
  sidebarCollapsed: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  permissions: Permission[];
}

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface ScreenPermissions {
  viewRoles: string[];
  componentPermissions: {
    [componentId: string]: ComponentPermission;
  };
  actionPermissions: {
    [actionName: string]: string[];
  };
}

export interface ComponentPermission {
  visibleTo: string[];
  enabledFor: string[];
  editableBy?: string[];
}

export interface BusinessRule {
  id: string;
  name: string;
  description?: string;
  type: 'validation' | 'visibility' | 'calculation' | 'navigation' | 'api';
  trigger: RuleTrigger;
  condition?: RuleCondition;
  actions: RuleAction[];
  priority: number;
  isActive: boolean;
}

export interface RuleTrigger {
  type:
    | 'on-load'
    | 'on-change'
    | 'on-submit'
    | 'on-click'
    | 'on-focus'
    | 'on-blur'
    | 'on-interval';
  targetComponentId?: string;
  targetField?: string;
  interval?: number;
}

export interface RuleCondition {
  type: 'simple' | 'complex' | 'expression';
  expression?: string;
  conditions?: SimpleCondition[];
  operator?: 'and' | 'or';
}

export interface SimpleCondition {
  field: string;
  operator:
    | 'equals'
    | 'not-equals'
    | 'greater-than'
    | 'less-than'
    | 'contains'
    | 'starts-with'
    | 'ends-with'
    | 'in'
    | 'not-in'
    | 'is-empty'
    | 'is-not-empty';
  value: unknown;
}

export interface RuleAction {
  type:
    | 'set-value'
    | 'set-visibility'
    | 'set-enabled'
    | 'set-required'
    | 'show-message'
    | 'navigate'
    | 'api-call'
    | 'refresh'
    | 'validate';
  targetComponentId?: string;
  config: Record<string, unknown>;
}

export interface PermissionCheckResult {
  hasPermission: boolean;
  reason?: string;
  requiredRoles?: string[];
  userRoles?: string[];
}

export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  routerLink?: string;
  url?: string;
  target?: string;
  items?: MenuItem[];
  visible?: boolean;
  disabled?: boolean;
  badge?: string;
  badgeSeverity?: 'success' | 'info' | 'warning' | 'danger';
  separator?: boolean;
  permissions?: string[];
  module?: string;
  order?: number;
}
