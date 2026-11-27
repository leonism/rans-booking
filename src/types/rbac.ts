export type AdminAccountStatus = 'active' | 'suspended';

export type PermissionId =
  | 'dashboard.view'
  | 'dashboard.export'
  | 'bookings.view'
  | 'bookings.create'
  | 'bookings.edit'
  | 'bookings.delete'
  | 'bookings.approve'
  | 'bookings.decline'
  | 'bookings.cancel'
  | 'bookings.complete'
  | 'bookings.reschedule'
  | 'bookings.export'
  | 'calendar.view'
  | 'calendar.manage'
  | 'calendar.block_dates'
  | 'emails.view'
  | 'emails.edit_templates'
  | 'emails.send_test'
  | 'config.view'
  | 'config.edit'
  | 'config.manage_integrations'
  | 'config.manage_security'
  | 'audit.view'
  | 'audit.export'
  | 'users.view'
  | 'users.create'
  | 'users.edit'
  | 'users.suspend'
  | 'users.delete'
  | 'users.assign_roles'
  | 'roles.view'
  | 'roles.create'
  | 'roles.edit'
  | 'roles.delete'
  | 'roles.assign_permissions'
  | 'system.view'
  | 'system.manage'
  | 'system.manage_sessions';

export interface RoleDefinition {
  id: string;
  name: string;
  description?: string;
  permissions: PermissionId[];
  isSystem?: boolean;
  /** System-protected roles cannot be deleted; Super Admin retains full access. */
  protected?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface AdminUser {
  id: string;
  googleSubjectId: string;
  email: string;
  displayName: string;
  username?: string;
  roleId: string;
  status: AdminAccountStatus;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  notes?: string;
}

export interface AdminUserPublic {
  id: string;
  email: string;
  displayName: string;
  username?: string;
  roleId: string;
  roleName?: string;
  status: AdminAccountStatus;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  permissions: PermissionId[];
}

export interface AuthSession {
  token: string;
  userId: string;
  email: string;
  displayName: string;
  roleId: string;
  roleName: string;
  permissions: PermissionId[];
  expiresAt: string;
  /** Legacy compatibility for existing UI paths; derived from permissions/role. */
  role?: 'owner' | 'viewer';
}

export interface GoogleAuthPayload {
  credential: string;
}

export interface AuthMeResponse {
  authenticated: boolean;
  user?: AdminUserPublic;
  session?: { expiresAt: string };
}

export interface CreateAdminUserInput {
  email: string;
  displayName: string;
  username?: string;
  roleId: string;
  status?: AdminAccountStatus;
  notes?: string;
}

export interface UpdateAdminUserInput {
  displayName?: string;
  username?: string;
  roleId?: string;
  status?: AdminAccountStatus;
  notes?: string;
}

export interface UpsertRoleInput {
  /** Omit to create a new role. */
  id?: string;
  name: string;
  description?: string;
  permissions: PermissionId[];
}

/** Data-access contract the Access tab uses for both webhook and API modes. */
export interface AccessApi {
  listUsers: () => Promise<AdminUserPublic[]>;
  createUser: (input: CreateAdminUserInput) => Promise<AdminUserPublic>;
  updateUser: (id: string, input: UpdateAdminUserInput) => Promise<AdminUserPublic>;
  deleteUser: (id: string) => Promise<void>;
  revokeSessions: (id: string) => Promise<number>;
  listRoles: () => Promise<RoleDefinition[]>;
  upsertRole: (input: UpsertRoleInput) => Promise<RoleDefinition>;
  deleteRole: (id: string) => Promise<void>;
}