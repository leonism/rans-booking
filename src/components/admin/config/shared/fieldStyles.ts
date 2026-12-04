export const CONFIG_LABEL_CLASS =
  'mb-1 block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]';

/** One height for every single-line control (input, select, dropdown). */
export const CONFIG_CONTROL_HEIGHT_CLASS = 'h-10 min-h-10';

/** Control chrome without width or height, so callers can size it. */
export const CONFIG_CONTROL_BASE_CLASS =
  'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 aria-invalid:border-red-500 aria-invalid:ring-red-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

/** Standard single-line input, including width and height. */
export const CONFIG_CONTROL_CLASS = `${CONFIG_CONTROL_BASE_CLASS} ${CONFIG_CONTROL_HEIGHT_CLASS}`;
export const CONFIG_INPUT_CLASS = `${CONFIG_CONTROL_CLASS} w-full`;

/** Compact input for dense table/card rows that must stay below 40px. */
export const CONFIG_COMPACT_INPUT_CLASS = `${CONFIG_CONTROL_BASE_CLASS} h-9 min-h-9 w-full`;

export const CONFIG_TEXTAREA_CLASS = `${CONFIG_CONTROL_BASE_CLASS} w-full min-h-[96px] resize-y`;
export const CONFIG_TEXTAREA_SHORT_CLASS = `${CONFIG_CONTROL_BASE_CLASS} w-full min-h-[72px] resize-y`;
export const CONFIG_TEXTAREA_LONG_CLASS = `${CONFIG_CONTROL_BASE_CLASS} w-full min-h-[110px] resize-y`;

/** Aligns a NativeSelect with `CONFIG_INPUT_CLASS` in the same row. */
export const CONFIG_SELECT_ALIGN_CLASS = `${CONFIG_CONTROL_HEIGHT_CLASS} py-2`;

export const CONFIG_HELP_CLASS = 'mt-1 text-[length:var(--text-11)] leading-snug text-slate-500';
export const CONFIG_ERROR_CLASS = 'mt-1 text-xs font-medium text-red-600';
export const CONFIG_REQUIRED_MARK_CLASS = 'text-red-600';
