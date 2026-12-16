export type AdminAccountStatus = 'active' | 'suspended';

export type PermissionId =
  | 'dashboard.view'
  | 'bookings.view'
  | 'bookings.create'
  | 'bookings.edit'
  | 'bookings.approve'
  | 'bookings.decline'
  | 'bookings.cancel'
  | 'bookings.complete'
  | 'bookings.reschedule'
  | 'bookings.export'
  | 'calendar.view'
  | 'calendar.manage'
  | 'emails.view'
  | 'emails.send_test'
  | 'config.view'
  | 'config.edit'
  | 'config.manage_integrations'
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

export interface UserNotificationPrefs {
  emailNewBooking?: boolean;
  emailBookingApproved?: boolean;
  emailBookingCancelled?: boolean;
  emailBookingReminder?: boolean;
  emailDailyDigest?: boolean;
}

export interface UserPreferences {
  language?: 'id' | 'en';
  theme?: 'light' | 'dark' | 'system';
  notifications?: UserNotificationPrefs;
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
  avatarUrl?: string;
  preferences?: UserPreferences;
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
  avatarUrl?: string;
  preferences?: UserPreferences;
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
  /** Send an invite/notification email to the newly added admin. Defaults to true on backend. */
  notifyByEmail?: boolean;
}

export interface UpdateAdminUserInput {
  displayName?: string;
  username?: string;
  roleId?: string;
  status?: AdminAccountStatus;
  notes?: string;
  avatarUrl?: string;
  preferences?: UserPreferences;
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
  uploadAvatar?: (fileName: string, mimeType: string, dataBase64: string) => Promise<{ url: string; user?: AdminUserPublic }>;
}