import { useCallback, useMemo } from 'react';
import type { AdminSession } from '@/src/types/booking';
import type {
  AccessApi,
  AdminUserPublic,
  CreateAdminUserInput,
  RoleDefinition,
  UpdateAdminUserInput,
  UpsertRoleInput
} from '@/src/types/rbac';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';

interface UseAdminAccessArgs {
  session: AdminSession | null;
  getWebhookUrl: () => string;
  handleAuthFailure: () => void;
}

function requireSession(session: AdminSession | null): AdminSession {
  if (!session) throw new Error('Sesi admin tidak tersedia.');
  return session;
}

function notSupported(): never {
  throw new Error('Manajemen akses tidak tersedia pada mode demo lokal browser.');
}

/**
 * User/role/session management for the Access tab.
 *
 * Every call goes through the backend, which re-checks the caller's permissions;
 * this hook only provides the transport. Browser-local demo mode has no account
 * store, so it reports that explicitly instead of faking success.
 */
export function useAdminAccess({ session, getWebhookUrl, handleAuthFailure }: UseAdminAccessArgs): AccessApi {
  const run = useCallback(
    async <T>(operation: (active: AdminSession) => Promise<T>): Promise<T> => {
      const active = requireSession(session);
      try {
        return await operation(active);
      } catch (error) {
        if (isAuthError(error)) handleAuthFailure();
        throw error;
      }
    },
    [session, handleAuthFailure]
  );

  const listUsers = useCallback(
    () =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), { action: 'list_admin_users', token: active.token });
          return (Array.isArray(data.users) ? data.users : []) as AdminUserPublic[];
        }
        if (active.mode === 'api') {
          const data = await fetchJson('/api/admin/users', { headers: authHeader(active.token) });
          return (Array.isArray(data.users) ? data.users : []) as AdminUserPublic[];
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const createUser = useCallback(
    (input: CreateAdminUserInput) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'create_admin_user',
            token: active.token,
            ...input
          });
          return data.user as AdminUserPublic;
        }
        if (active.mode === 'api') {
          const data = await fetchJson('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader(active.token) },
            body: JSON.stringify(input)
          });
          return data.user as AdminUserPublic;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const updateUser = useCallback(
    (id: string, input: UpdateAdminUserInput) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'update_admin_user',
            token: active.token,
            userId: id,
            ...input
          });
          return data.user as AdminUserPublic;
        }
        if (active.mode === 'api') {
          const data = await fetchJson(`/api/admin/users/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...authHeader(active.token) },
            body: JSON.stringify(input)
          });
          return data.user as AdminUserPublic;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const deleteUser = useCallback(
    (id: string) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          await callWebhook(getWebhookUrl(), { action: 'delete_admin_user', token: active.token, userId: id });
          return;
        }
        if (active.mode === 'api') {
          await fetchJson(`/api/admin/users/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: authHeader(active.token)
          });
          return;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const revokeSessions = useCallback(
    (id: string) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'revoke_admin_sessions',
            token: active.token,
            userId: id
          });
          return Number(data.revoked) || 0;
        }
        if (active.mode === 'api') {
          const data = await fetchJson(`/api/admin/users/${encodeURIComponent(id)}/revoke-sessions`, {
            method: 'POST',
            headers: authHeader(active.token)
          });
          return Number(data.revoked) || 0;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const listRoles = useCallback(
    () =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), { action: 'list_roles', token: active.token });
          return (Array.isArray(data.roles) ? data.roles : []) as RoleDefinition[];
        }
        if (active.mode === 'api') {
          const data = await fetchJson('/api/admin/roles', { headers: authHeader(active.token) });
          return (Array.isArray(data.roles) ? data.roles : []) as RoleDefinition[];
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const upsertRole = useCallback(
    (input: UpsertRoleInput) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'upsert_role',
            token: active.token,
            roleId: input.id,
            id: input.id,
            name: input.name,
            description: input.description,
            permissions: input.permissions
          });
          return data.role as RoleDefinition;
        }
        if (active.mode === 'api') {
          const isCreate = !input.id;
          const data = await fetchJson(
            isCreate ? '/api/admin/roles' : `/api/admin/roles/${encodeURIComponent(input.id as string)}`,
            {
              method: isCreate ? 'POST' : 'PATCH',
              headers: { 'Content-Type': 'application/json', ...authHeader(active.token) },
              body: JSON.stringify({ name: input.name, description: input.description, permissions: input.permissions })
            }
          );
          return data.role as RoleDefinition;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const deleteRole = useCallback(
    (id: string) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          await callWebhook(getWebhookUrl(), { action: 'delete_role', token: active.token, roleId: id });
          return;
        }
        if (active.mode === 'api') {
          await fetchJson(`/api/admin/roles/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: authHeader(active.token)
          });
          return;
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  const uploadAvatar = useCallback(
    (fileName: string, mimeType: string, dataBase64: string) =>
      run(async (active) => {
        if (active.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'upload_profile_avatar',
            token: active.token,
            fileName,
            mimeType,
            dataBase64,
          });
          return { url: String(data.url || ''), user: data.user as AdminUserPublic | undefined };
        }
        if (active.mode === 'api') {
          const data = await fetchJson('/api/admin/profile/avatar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader(active.token) },
            body: JSON.stringify({ fileName, mimeType, dataBase64 }),
          });
          return { url: String(data.url || ''), user: data.user as AdminUserPublic | undefined };
        }
        return notSupported();
      }),
    [run, getWebhookUrl]
  );

  return useMemo(
    () => ({ listUsers, createUser, updateUser, deleteUser, revokeSessions, listRoles, upsertRole, deleteRole, uploadAvatar }),
    [listUsers, createUser, updateUser, deleteUser, revokeSessions, listRoles, upsertRole, deleteRole, uploadAvatar]
  );
}
