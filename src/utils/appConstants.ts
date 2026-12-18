export const STORAGE_KEYS = {
  config: 'rans_system_config',
  bookings: 'rans_bookings_db',
  session: 'rans_admin_session',
  logoutBroadcast: 'rans_admin_logout_broadcast',
  /** Per-user avatar cache; mirrors the uploaded image so navigation never flashes a blank avatar. */
  avatar: 'rans_profile_avatar'
} as const;

/** Only used in offline/local mode, where the data never leaves this browser. */
export const LOCAL_ADMIN_KEY = 'rans2026';
