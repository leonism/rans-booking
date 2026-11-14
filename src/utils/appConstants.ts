export const STORAGE_KEYS = {
  config: 'rans_system_config',
  bookings: 'rans_bookings_db',
  session: 'rans_admin_session'
} as const;

/** Only used in offline/local mode, where the data never leaves this browser. */
export const LOCAL_ADMIN_KEY = 'rans2026';
