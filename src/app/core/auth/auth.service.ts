import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, delay, throwError } from 'rxjs';
import {
  User,
  AuthState,
  LoginRequest,
  LoginResponse,
  Permission,
  UserPreferences,
} from '../../models';

const MOCK_USERS: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    displayName: 'Admin User',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=4f46e5&color=fff',
    roles: ['Admin'],
    isActive: true,
    lastLogin: new Date().toISOString(),
    preferences: {
      theme: 'light',
      language: 'en',
      dateFormat: 'MM/dd/yyyy',
      timeFormat: 'HH:mm',
      timezone: 'UTC',
      pageSize: 10,
      sidebarCollapsed: false,
    },
  },
  {
    id: '2',
    username: 'manager',
    email: 'manager@example.com',
    firstName: 'Manager',
    lastName: 'User',
    displayName: 'Manager User',
    avatar: 'https://ui-avatars.com/api/?name=Manager+User&background=10b981&color=fff',
    roles: ['Manager'],
    isActive: true,
    lastLogin: new Date().toISOString(),
    preferences: {
      theme: 'light',
      language: 'en',
      dateFormat: 'MM/dd/yyyy',
      timeFormat: 'HH:mm',
      timezone: 'UTC',
      pageSize: 10,
      sidebarCollapsed: false,
    },
  },
  {
    id: '3',
    username: 'viewer',
    email: 'viewer@example.com',
    firstName: 'Viewer',
    lastName: 'User',
    displayName: 'Viewer User',
    avatar: 'https://ui-avatars.com/api/?name=Viewer+User&background=f59e0b&color=fff',
    roles: ['Viewer'],
    isActive: true,
    lastLogin: new Date().toISOString(),
    preferences: {
      theme: 'light',
      language: 'en',
      dateFormat: 'MM/dd/yyyy',
      timeFormat: 'HH:mm',
      timezone: 'UTC',
      pageSize: 10,
      sidebarCollapsed: false,
    },
  },
];

const MOCK_PASSWORDS: Record<string, string> = {
  admin: 'admin123',
  manager: 'manager123',
  viewer: 'viewer123',
};

const MOCK_PERMISSIONS: Permission[] = [
  // Admin permissions - full access
  { id: '1', role: 'Admin', module: 'Dashboard', actions: ['View'] },
  { id: '2', role: 'Admin', module: 'Users', actions: ['View', 'Create', 'Update', 'Delete', 'Export'] },
  { id: '3', role: 'Admin', module: 'Roles', actions: ['View', 'Create', 'Update', 'Delete'] },
  { id: '4', role: 'Admin', module: 'Permissions', actions: ['View', 'Create', 'Update', 'Delete'] },
  { id: '5', role: 'Admin', module: 'Screens', actions: ['View', 'Create', 'Update', 'Delete'] },
  { id: '6', role: 'Admin', module: 'Orders', actions: ['View', 'Create', 'Update', 'Delete', 'Export', 'Approve'] },
  { id: '7', role: 'Admin', module: 'Products', actions: ['View', 'Create', 'Update', 'Delete', 'Export'] },
  { id: '8', role: 'Admin', module: 'Customers', actions: ['View', 'Create', 'Update', 'Delete', 'Export'] },
  { id: '9', role: 'Admin', module: 'Reports', actions: ['View', 'Export', 'Print'] },
  { id: '10', role: 'Admin', module: 'Settings', actions: ['View', 'Update'] },

  // Manager permissions - limited admin access
  { id: '11', role: 'Manager', module: 'Dashboard', actions: ['View'] },
  { id: '12', role: 'Manager', module: 'Users', actions: ['View'] },
  { id: '13', role: 'Manager', module: 'Orders', actions: ['View', 'Create', 'Update', 'Export', 'Approve'] },
  { id: '14', role: 'Manager', module: 'Products', actions: ['View', 'Create', 'Update', 'Export'] },
  { id: '15', role: 'Manager', module: 'Customers', actions: ['View', 'Create', 'Update', 'Export'] },
  { id: '16', role: 'Manager', module: 'Reports', actions: ['View', 'Export', 'Print'] },

  // Viewer permissions - read only
  { id: '17', role: 'Viewer', module: 'Dashboard', actions: ['View'] },
  { id: '18', role: 'Viewer', module: 'Orders', actions: ['View'] },
  { id: '19', role: 'Viewer', module: 'Products', actions: ['View'] },
  { id: '20', role: 'Viewer', module: 'Customers', actions: ['View'] },
  { id: '21', role: 'Viewer', module: 'Reports', actions: ['View'] },
];

const STORAGE_KEY = 'lcp_auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly state = signal<AuthState>({
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    permissions: [],
  });

  readonly user = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => this.state().isAuthenticated);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly error = computed(() => this.state().error);
  readonly permissions = computed(() => this.state().permissions);
  readonly roles = computed(() => this.state().user?.roles ?? []);

  constructor(private router: Router) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        const user = MOCK_USERS.find((u) => u.id === data.userId);
        if (user && data.token) {
          const userPermissions = MOCK_PERMISSIONS.filter((p) =>
            user.roles.includes(p.role)
          );
          this.state.set({
            user,
            token: data.token,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            permissions: userPermissions,
          });
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private saveToStorage(userId: string, token: string, refreshToken: string): void {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ userId, token, refreshToken })
    );
  }

  private generateToken(): string {
    return 'jwt_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    this.state.update((s) => ({ ...s, isLoading: true, error: null }));

    const user = MOCK_USERS.find((u) => u.username === request.username);
    const validPassword = MOCK_PASSWORDS[request.username];

    if (!user || request.password !== validPassword) {
      this.state.update((s) => ({
        ...s,
        isLoading: false,
        error: 'Invalid username or password',
      }));
      return throwError(() => new Error('Invalid username or password')).pipe(
        delay(500)
      );
    }

    if (!user.isActive) {
      this.state.update((s) => ({
        ...s,
        isLoading: false,
        error: 'Account is disabled',
      }));
      return throwError(() => new Error('Account is disabled')).pipe(delay(500));
    }

    const token = this.generateToken();
    const refreshToken = this.generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const userPermissions = MOCK_PERMISSIONS.filter((p) =>
      user.roles.includes(p.role)
    );

    this.state.set({
      user,
      token,
      refreshToken,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      permissions: userPermissions,
    });

    if (request.rememberMe) {
      this.saveToStorage(user.id, token, refreshToken);
    }

    return of({
      user,
      token,
      refreshToken,
      expiresAt,
    }).pipe(delay(500));
  }

  logout(): void {
    this.state.set({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      permissions: [],
    });
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  refreshAuthToken(): Observable<{ token: string; refreshToken: string }> {
    const currentState = this.state();
    if (!currentState.refreshToken || !currentState.user) {
      return throwError(() => new Error('No refresh token available'));
    }

    const newToken = this.generateToken();
    const newRefreshToken = this.generateToken();

    this.state.update((s) => ({
      ...s,
      token: newToken,
      refreshToken: newRefreshToken,
    }));

    this.saveToStorage(currentState.user.id, newToken, newRefreshToken);

    return of({ token: newToken, refreshToken: newRefreshToken }).pipe(delay(200));
  }

  updatePreferences(preferences: Partial<UserPreferences>): Observable<User> {
    const currentUser = this.state().user;
    if (!currentUser) {
      return throwError(() => new Error('No user logged in'));
    }

    const updatedUser: User = {
      ...currentUser,
      preferences: {
        ...currentUser.preferences!,
        ...preferences,
      },
    };

    this.state.update((s) => ({ ...s, user: updatedUser }));

    return of(updatedUser).pipe(delay(200));
  }

  getToken(): string | null {
    return this.state().token;
  }

  isAdmin(): boolean {
    return this.roles().includes('Admin');
  }

  hasRole(role: string): boolean {
    return this.roles().includes(role);
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some((role) => this.roles().includes(role));
  }

  hasAllRoles(roles: string[]): boolean {
    return roles.every((role) => this.roles().includes(role));
  }
}
