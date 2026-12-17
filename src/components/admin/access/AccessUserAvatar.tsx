import React from 'react';
import { getInitials } from '@/src/components/admin/access/accessTabUtils';

interface AccessUserAvatarProps {
  name?: string;
  email?: string;
  avatarUrl?: string;
  size?: 'sm' | 'md';
}

/** User avatar for the Access & Roles lists; falls back to initials when no image exists. */
export const AccessUserAvatar: React.FC<AccessUserAvatarProps> = ({ name, email, avatarUrl, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'h-10 w-10 text-xs' : 'h-11 w-11 text-sm';
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt=""
        aria-hidden="true"
        className={`${sizeClass} shrink-0 rounded-full bg-brand-soft object-cover ring-1 ring-brand-primary/10`}
      />
    );
  }
  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-dark ring-1 ring-brand-primary/10`}
      aria-hidden="true"
    >
      {getInitials(name, email)}
    </div>
  );
};
