export const CSS = `
/* mobius-ui:Root v1 — keep in sync; library candidate. Diverge below the marker only. */
.cn-root {
  position: relative;
  display: flex; flex-direction: column;
  height: 100%; width: 100%; max-width: 100%;
  overflow: hidden;
  background: var(--bg); color: var(--text); font-family: var(--font);
  -webkit-font-smoothing: antialiased;
}
.cn-root :where(input, textarea) { caret-color: var(--accent); }
/* /mobius-ui:Root */
/* Neutral roles: purple marks a detail (unread dots, counts, spinners, focus
   rings, the brand), never an area. Selected, buttons and washes read from the
   theme's neutral roles, with fallbacks for a shell that predates them.
   Declared on :root so sheets and menus portaled to <body> share them. */
:root {
  --cn-sel: var(--sel-fill, var(--surface-2));
  --cn-wash: var(--hover-wash, color-mix(in srgb, var(--text) 6%, transparent));
  --cn-focus-edge: var(--focus-edge, color-mix(in srgb, var(--text) 40%, var(--border)));
  --cn-strong: var(--strong-fill, var(--text));
  --cn-strong-fg: var(--strong-fg, var(--bg));
}
.cn-root ::selection { background: color-mix(in srgb, var(--accent) 48%, transparent); color: var(--text); }
/* The shell's body holds Social's own scrollers (the feed, an open chat), so it
   does not scroll itself. */
.cn-body { display: flex; flex-direction: column; overflow: hidden; line-height: normal; }
.cn-body > .cn-scroll, .cn-body > .cn-thread { flex: 1; }
.cn-scroll {
  min-height: 0; overflow-y: auto; overflow-x: hidden;
  padding: 0 var(--m-space-6, 24px) 24px;
  word-break: break-word; overflow-wrap: anywhere;
}
.cn-scroll.is-board { padding-bottom: 0; }
.cn-content { width: 100%; max-width: 712px; margin: 0 auto; }

/* ── Top bar: the kit's header, with the three places and the account in it ── */
.cn-header, .cn-header-note { --cn-edge: calc(max(0px, (100% - var(--m-container-max, 760px)) / 2) + 24px); }
.cn-header .m-app-header__lead { min-width: 0; }
.cn-header .m-app-header__actions { flex: 0 1 auto; min-width: 0; gap: 8px; }
.cn-header-note { flex: none; margin: 0; padding: 8px var(--cn-edge) 0; color: var(--muted); font-size: 13px; line-height: 20px; }
.cn-header-chip {
  display: inline-flex; align-items: center; gap: 8px; min-width: 0; max-width: 200px;
  min-height: 44px; font-size: 13px; font-weight: 500; color: var(--muted);
}
.cn-header-chip.is-loading { width: 104px; }
.cn-header-chip-avatar-skeleton, .cn-header-chip-line-skeleton {
  display: block; flex: 0 0 auto;
  background: color-mix(in srgb, var(--surface-2, var(--surface)) 84%, transparent);
  animation: cn-skeleton-pulse 1.4s ease-in-out infinite alternate;
}
.cn-header-chip-avatar-skeleton { width: 30px; height: 30px; border-radius: 50%; }
.cn-header-chip-line-skeleton { width: 46px; height: 10px; border-radius: 5px; }

/* ── Avatars: flat discs ────────────────────────────────── */
.cn-avatar {
  width: 40px; height: 40px; border-radius: 50%; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 600; color: #fff; letter-spacing: -0.02em;
  position: relative; overflow: hidden;
  box-shadow: none;
}
.cn-avatar-image { width: 100%; height: 100%; display: block; object-fit: cover; }
.cn-avatar.is-small { width: 30px; height: 30px; font-size: 10px; }
.cn-avatar.is-micro { width: 21px; height: 21px; font-size: 7px; border-width: 1px; }
.cn-avatar-btn {
  min-width: 44px; min-height: 44px; padding: 2px; border: 0; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: transparent; cursor: pointer; -webkit-appearance: none; appearance: none;
}
.cn-avatar-btn .cn-avatar-visual { flex: 0 0 auto; }
.cn-avatar-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (hover: hover) { .cn-avatar-btn:hover { filter: brightness(1.06); } }
.cn-avatar-btn:active { transform: scale(0.94); }
@media (prefers-reduced-motion: reduce) { .cn-avatar-btn:active { transform: none; } }
.cn-avatar.is-large {
  width: 76px; height: 76px; font-size: 23px;
  box-shadow: none;
}
.cn-avatar.is-group {
  border-radius: var(--m-radius-card, 12px);
  background: var(--surface-2); border: 1px solid var(--border);
  color: var(--text);
}

/* ── Board: tighter, timeline-style rows ────────────────────────────────── */
/* Flat, divided rows: avatar, handle with the time on the right, text, actions. */
.cn-feed { padding-top: 4px; }
.cn-post {
  display: grid; grid-template-columns: 36px minmax(0, 1fr); column-gap: 12px;
  padding: 14px 0 10px;
  position: relative; cursor: pointer;
}
.cn-post + .cn-post { border-top: 1px solid var(--border); }
.cn-post > .cn-avatar, .cn-post > .cn-avatar-btn .cn-avatar-visual { width: 36px; height: 36px; font-size: 13px; }
.cn-post > .cn-avatar-btn { min-width: 44px; min-height: 44px; margin: -4px; padding: 0; }
.cn-post.is-pending { cursor: default; }
.cn-post > .cn-avatar, .cn-post > .cn-avatar-btn { grid-column: 1; grid-row: 1; align-self: start; }
.cn-post-main { grid-column: 2; min-width: 0; }
.cn-post-head { min-height: 22px; display: flex; align-items: center; gap: 8px; }
.cn-post-time { margin-left: auto; flex: 0 0 auto; font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.cn-post-head > .cn-own-actions { background: var(--bg); }
.cn-role-label {
  display: inline-flex; align-items: center; flex: 0 0 auto; height: 20px; padding: 0 7px; margin-left: 6px;
  border-radius: 999px; vertical-align: 1px;
  background: color-mix(in srgb, var(--text) 9%, transparent);
  color: var(--muted); font: 500 12px/1 var(--font);
}
.cn-profile-name .cn-role-label { vertical-align: 2px; }
.cn-role-manage { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--border); }
.cn-role-manage h4 { margin: 0 0 8px; color: var(--muted); font: 600 13px/20px var(--font); }
.cn-role-manage .cn-sheet-actions { flex-wrap: wrap; align-items: center; justify-content: flex-start; margin-top: 0; }
.cn-role-label.is-banned {
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  color: var(--danger-text, var(--danger));
}
.cn-banned-screen {
  width: min(calc(100% - 32px), 712px); margin: 24px auto; padding: 32px 24px; border-radius: var(--m-radius-card, 12px); text-align: center;
  border: 1px solid var(--border-light, var(--border)); background: var(--surface);
}
.cn-banned-screen h2 { margin: 0 0 8px; font-size: 18px; line-height: 24px; font-weight: 600; color: var(--text); }
.cn-banned-screen p { margin: 0 auto; max-width: 440px; color: var(--muted); font-size: 14px; line-height: 20px; }
.cn-role-label.is-owner {
  background: var(--cn-sel);
  color: var(--text);
}
.cn-own-actions {
  position: absolute; top: 7px; right: 0; display: flex; gap: 0;
  transition: opacity .14s ease;
}
.cn-own-actions.is-compact { position: static; margin-left: auto; align-self: center; }
.cn-own-action {
  width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: transparent; color: var(--muted); cursor: pointer;
  transition: background .14s ease, color .14s ease, transform .1s ease;
}
.cn-own-actions.is-compact .cn-own-action { width: 32px; height: 32px; margin: -6px 0; }
.cn-own-action:hover { color: var(--text); background: color-mix(in srgb, var(--text) 8%, transparent); }
.cn-own-action.is-danger:hover { color: var(--danger-text, var(--danger)); background: color-mix(in srgb, var(--danger) 10%, transparent); }
.cn-own-action:active { transform: scale(.94); }
.cn-own-action:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.cn-own-action:disabled { opacity: .4; cursor: default; }
.cn-own-action svg { width: 17px; height: 17px; }
.cn-own-actions.is-compact .cn-own-action svg { width: 15px; height: 15px; }
@media (hover: hover) and (pointer: fine) {
  .cn-own-actions { opacity: 0; }
  .cn-reply-row:hover .cn-own-actions,
  .cn-own-actions:focus-within { opacity: 1; }
  /* Separate rule: a browser without :has() drops only this one. */
  .cn-post:hover:not(:has(.cn-inline-replies:hover, .cn-reply-composer:hover)) .cn-post-head > .cn-own-actions { opacity: 1; }
}
.cn-sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
.cn-edited { margin-left: 5px; font-size: 12px; color: var(--muted); font-weight: 400; }
.cn-inline-edit { margin-top: 4px; }
.cn-inline-edit-field {
  display: block; width: 100%; min-height: 40px; max-height: 320px; resize: none; overflow-y: auto;
  padding: 9px 12px; border-radius: var(--m-radius-control, 8px); border: 1px solid var(--cn-focus-edge);
  background: var(--surface); color: var(--text);
  font: inherit; font-size: 15px; line-height: 1.45;
}
.cn-inline-edit-field:focus { outline: none; }
.cn-inline-edit-bar { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.cn-inline-edit-hint { flex: 1; min-width: 0; font-size: 12px; color: var(--muted); }
.cn-inline-edit-hint kbd {
  font: inherit; font-size: 11px; padding: 1px 5px; border-radius: 5px;
  border: 1px solid var(--border); background: var(--surface-2);
}
@media (hover: none) {
  .cn-own-action, .cn-own-actions.is-compact .cn-own-action { width: 44px; height: 44px; }
  .cn-own-actions.is-compact .cn-own-action { margin: -12px 0; }
  /* The icons, not their 44px boxes, end on the text's edge. The date has its
     own space here, so a backing would only hide the text below. */
  .cn-post-head > .cn-own-actions { top: 4px; right: -12px; background: none; }
  .cn-post.is-mine .cn-post-head, .cn-post.is-moderated .cn-post-head { padding-right: 80px; }
}
@media (hover: hover) and (pointer: fine) {
  .cn-post-head > .cn-own-actions { top: 4px; }
  /* The time steps aside for the icons, exactly when they show (above). */
  .cn-post.is-moderated { --cn-icons: 44px; }
  .cn-post.is-mine { --cn-icons: 84px; }
  .cn-post:hover:not(:has(.cn-inline-replies:hover, .cn-reply-composer:hover)) .cn-post-head,
  .cn-post-head:has(> .cn-own-actions:focus-within) { padding-right: var(--cn-icons, 0); }
}
@media (hover: none) {
  .cn-inline-edit-hint { visibility: hidden; }
}
.cn-person {
  padding: 0; border: 0; background: transparent; text-align: left; color: inherit;
  font-family: var(--font); cursor: pointer; min-height: 24px; min-width: 0;
  display: flex; align-items: baseline; gap: 4px;
}
.cn-person-name { font-size: 14px; font-weight: 600; line-height: 1.25; letter-spacing: -0.018em; }
.cn-post-head .cn-person { flex: 0 1 auto; }
.cn-post-head .cn-person-name { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; line-height: 20px; }
.cn-post-head .cn-edited { flex: 0 0 auto; }
.cn-person:disabled { cursor: default; }
.cn-meta { font-size: 13px; color: var(--muted); }
.cn-post-dot { color: var(--muted); font-size: 13px; }
.cn-post-copy {
  font-size: 15px; line-height: 1.5; margin: 4px 0 0;
  letter-spacing: -0.01em; white-space: pre-wrap;
}
.cn-pending-status { font-variant-numeric: tabular-nums; }
.cn-pending-image {
  margin-top: 12px; overflow: hidden; border-radius: var(--m-radius-card, 12px); background: transparent;
}
.cn-pending-image img {
  width: 100%; max-height: 520px; display: block; object-fit: contain;
}
.cn-pending-gallery img { width: 100%; height: 100%; display: block; object-fit: cover; }

.cn-board-chat { min-height: 100%; display: flex; flex-direction: column; }
.cn-board-join {
  display: flex; align-items: center; gap: 12px;
  max-width: 712px; margin-inline: auto; min-height: 48px; padding: 6px 8px 6px 18px;
  border: 1px solid var(--border); border-radius: 999px;
  background: color-mix(in srgb, var(--surface) 82%, transparent);
  backdrop-filter: blur(16px) saturate(140%); -webkit-backdrop-filter: blur(16px) saturate(140%);
  pointer-events: auto;
}
.cn-board-join-text { flex: 1; min-width: 0; color: var(--muted); font-size: 14px; }
.cn-composer-disclosure {
  margin: 7px 4px 0 56px; color: var(--muted); font-size: 12px; line-height: 1.35;
}

/* Reactions + compose */
.cn-post-actions { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 2px 0 0 -10px; max-width: 460px; }
.cn-react {
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 44px; min-width: 44px; padding: 0 10px; border-radius: 999px;
  border: 0; background: transparent; color: var(--muted);
  font-family: var(--font); font-size: 13px; font-weight: 500; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.1s ease;
}
.cn-react:hover { background: var(--cn-wash); }
.cn-react:active { transform: scale(0.94); }
.cn-react.is-active { color: var(--text); background: var(--cn-sel); }
.cn-react:disabled { opacity: 0.46; cursor: default; transform: none; }
.cn-reply-summary { padding-inline: 5px 10px; }
.cn-reactions {
  display: flex; flex: 1 1 180px; flex-wrap: wrap;
  align-items: center; gap: 5px; min-width: 0;
}
.cn-reaction-chip {
  box-sizing: border-box; width: auto; min-width: 44px; height: 44px; padding: 0; border-radius: 10px;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  border: 0; background: transparent; color: var(--muted); font: 500 12px var(--font); cursor: pointer;
  transition: transform .1s ease;
}
.cn-reaction-visual {
  min-width: 30px; height: 30px; padding: 3px 10px; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
  background: transparent;
  transition: background .14s ease, border-color .14s ease;
}
.cn-reaction-chip:hover .cn-reaction-visual { background: var(--surface); border-color: color-mix(in srgb, var(--text) 30%, var(--border)); }
.cn-reaction-chip:active { transform: scale(.94); }
/* Your own reaction: a grey chip with a brighter edge, never colour alone. */
.cn-reaction-chip.is-reacted .cn-reaction-visual {
  border-color: var(--cn-focus-edge);
  background: var(--cn-sel); color: var(--text);
}
.cn-flat-emoji { width: 19px; height: 19px; display: block; object-fit: contain; }
.cn-reaction-chip .cn-flat-emoji { width: 17px; height: 17px; }
.cn-reaction-chip b { font: inherit; }
.cn-add-reaction svg { width: 18px; height: 18px; }
/* Float without moving the post. The picker chooses the roomier side when
   the feed edge or composer would cover its choices. */
.cn-reaction-picker {
  position: absolute; z-index: 30; left: 0; top: calc(100% + 6px);
  width: max-content; max-width: 100%; padding: 10px;
  background: var(--m-menu-fill, var(--surface)); border: 1px solid var(--m-menu-line, var(--border)); border-radius: var(--m-radius-menu, 12px);
  box-shadow: var(--m-menu-shadow, 0 14px 38px rgba(0, 0, 0, .38));
  animation: cn-reaction-in .16s cubic-bezier(.2,.8,.2,1) both;
}
.cn-reaction-picker.is-above { top: auto; bottom: calc(100% + 6px); }
.cn-reaction-picker.is-bounded { overflow-y: auto; overscroll-behavior: contain; }
.cn-reactions.is-reply { flex-wrap: wrap; }
.cn-reactions.is-reply .cn-reaction-picker {
  position: relative; top: auto; left: auto; right: auto;
  flex-basis: 100%; width: 100%; min-width: 0; max-width: 100%;
}
.cn-reactions.is-reply .cn-reaction-grid { grid-template-columns: repeat(auto-fit, 44px); }
.cn-reaction-picker-title {
  display: block; padding: 2px 4px 8px; color: var(--muted);
  font-size: 12px; font-weight: 500;
}
.cn-reaction-grid { display: grid; grid-template-columns: repeat(6, 44px); gap: 3px; }
.cn-reaction-grid button {
  box-sizing: border-box; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--m-radius-control, 8px);
  background: transparent; font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
  font-size: 20px; cursor: pointer; transition: background .12s ease, transform .12s ease;
}
.cn-reaction-grid .cn-flat-emoji { width: 21px; height: 21px; margin: auto; }
.cn-reaction-grid button:hover { background: var(--cn-wash); transform: translateY(-1px); }
.cn-reaction-grid button.is-reacted { background: var(--cn-sel); box-shadow: inset 0 0 0 1px var(--cn-focus-edge); }
.cn-reply-avatars { display: inline-flex; padding-left: 4px; }
.cn-reply-icon { width: 15px; height: 15px; flex: 0 0 auto; }
.cn-reply-avatars .cn-avatar + .cn-avatar { margin-left: -7px; }
.cn-reply-avatars .cn-avatar { box-shadow: none; outline: 2px solid var(--background); }
@keyframes cn-reaction-in { from { opacity: .4; transform: translateY(6px) scale(.96); } to { opacity: 1; transform: none; } }

.cn-profile-preview {
  position: relative; display: grid; grid-template-columns: auto minmax(0,1fr) auto;
  align-items: center; gap: 12px; margin: 2px 0 12px; padding: 14px;
  border: 1px solid var(--border); border-radius: var(--m-radius-card, 12px); background: var(--surface);
  box-shadow: none; cursor: default;
  animation: cn-reaction-in .18s cubic-bezier(.2,.8,.2,1) both;
}
.cn-profile-preview-copy { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.cn-profile-preview-copy strong { font-size: 14px; font-weight: 600; }
.cn-profile-preview-copy span, .cn-profile-preview-status { color: var(--muted); font-size: 13px; line-height: 1.4; }
.cn-profile-preview-bio {
  color: var(--text) !important; margin-top: 2px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.cn-profile-preview-actions { display: flex; align-items: center; gap: 7px; padding-right: 30px; }
.cn-profile-preview-status { grid-column: 1 / -1; min-height: 44px; display: flex; align-items: center; }
.cn-profile-preview-close {
  position: absolute; top: 4px; right: 4px; min-width: 44px; min-height: 44px; padding: 0;
  display: flex; align-items: center; justify-content: center; border: 0; border-radius: 50%;
  background: transparent; color: var(--muted); cursor: pointer;
}
.cn-profile-preview-close:hover { background: color-mix(in srgb, var(--text) 7%, transparent); color: var(--text); }
.cn-profile-preview-close svg { width: 16px; height: 16px; }

.cn-inline-thread {
  position: relative; width: 100%; min-width: 0; max-height: min(360px, 48vh);
  margin: 6px 0 4px; padding-left: 16px; overflow: hidden;
  display: flex; flex-direction: column;
  border: 0; border-left: 1px solid color-mix(in srgb, var(--border) 55%, var(--bg)); border-radius: 0;
  background: transparent; cursor: default;
}
/* Replies read as a quiet indented list: handle, text, no avatars or dividers. */
/* Inner room so hover states and 44px buttons aren't clipped by the scroller. */
.cn-inline-replies { flex: 0 1 auto; min-height: 0; overflow-y: auto; margin-left: -12px; padding: 4px 8px 4px 12px; overscroll-behavior: contain auto; }
.cn-inline-replies .cn-reply-row { padding: 6px 0 8px; gap: 0; }
.cn-inline-replies .cn-reply-row + .cn-reply-row { border-top: 0; }
.cn-inline-replies .cn-reactions.is-reply { margin: -6px 0 -10px -8px; }
.cn-inline-replies .cn-reply-copy p { margin-top: 2px; }
.cn-inline-replies .cn-reply-row > .cn-avatar,
.cn-inline-replies .cn-reply-row > .cn-avatar-btn { display: none; }
.cn-thread-loading { min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--muted); font-size: 13px; }
.cn-inline-thread .cn-reply-composer { padding: 0; background: transparent; }
.cn-confirm-sheet { max-width: 420px; }
.cn-feed-skeleton { padding-top: 2px; }
.cn-post-skeleton {
  display: grid; grid-template-columns: 42px 1fr; gap: 11px;
  min-height: 150px; padding: 16px 0; border-bottom: 1px solid var(--border);
}

.cn-post-copy a, .cn-inline-replies p a {
  color: inherit; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere;
}
.cn-post-copy a:hover, .cn-inline-replies p a:hover { text-decoration-thickness: 2px; }
.cn-link-preview {
  min-height: 58px; margin-top: 10px; padding: 10px 12px;
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border); border-radius: var(--m-radius-card, 12px);
  background: transparent; color: inherit; text-decoration: none;
  transition: border-color .14s ease, background .14s ease;
}
.cn-link-preview:hover {
  border-color: color-mix(in srgb, var(--text) 30%, var(--border));
  background: var(--cn-wash);
}
.cn-link-preview-mark {
  width: 30px; height: 30px; flex: 0 0 auto; display: grid; place-items: center;
  border: 1px solid var(--border); border-radius: 8px; color: var(--muted); font-size: 15px;
}
.cn-link-preview-copy { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cn-link-preview-copy strong { font-size: 13px; font-weight: 600; }
.cn-link-preview-copy span {
  overflow: hidden; color: var(--muted); font-size: 12px;
  white-space: nowrap; text-overflow: ellipsis;
}
.cn-skeleton-avatar, .cn-skeleton-copy i {
  display: block; background: color-mix(in srgb, var(--surface-2, var(--surface)) 84%, transparent);
  animation: cn-skeleton-pulse 1.4s ease-in-out infinite alternate;
}
.cn-skeleton-avatar { width: 42px; height: 42px; border-radius: 50%; }
.cn-skeleton-copy { padding-top: 4px; }
.cn-skeleton-copy i { height: 11px; margin-bottom: 12px; border-radius: 5px; }
.cn-skeleton-copy i:nth-child(1) { width: 32%; }
.cn-skeleton-copy i:nth-child(2) { width: 88%; margin-top: 24px; }
.cn-skeleton-copy i:nth-child(3) { width: 61%; }
@keyframes cn-skeleton-pulse { to { opacity: 0.42; } }
/* ── Rows (conversations, people) ───────────────────────────────────────── */
.cn-row {
  width: 100%; min-height: 68px; padding: 12px 8px; display: flex; align-items: center; gap: 13px;
  background: transparent; border: 0; border-radius: var(--m-radius-control, 8px);
  text-align: left; color: inherit; font-family: var(--font); cursor: pointer;
  position: relative; transition: background 0.15s ease;
}
.cn-row + .cn-row::before, .cn-people-item + .cn-people-item > .cn-row::before {
  content: ""; position: absolute; top: 0; left: 57px; right: 4px; height: 1px;
  background: var(--border); opacity: 0.6;
}
.cn-row:hover { background: var(--cn-wash); }
.cn-row:active { background: color-mix(in srgb, var(--text) 10%, transparent); }
.cn-row-copy { min-width: 0; flex: 1; }
/* The name starts on the page's edge; the hover wash reaches past it. */
.cn-people-item > .cn-row { width: calc(100% + 16px); margin: 0 -8px; }
.cn-people-item + .cn-people-item > .cn-row::before { right: 8px; }
/* People rows: owners and admins see Ban on the right while hovering or focusing a row (always on touch). */
.cn-people-item { position: relative; }
.cn-quick-ban {
  position: absolute; top: calc(50% - 16px); right: 0;
  border-radius: var(--m-radius-control, 8px); background: var(--bg); opacity: 0; pointer-events: none; transition: opacity .12s ease;
}
.cn-people-item:hover .cn-quick-ban, .cn-people-item:focus-within .cn-quick-ban { opacity: 1; pointer-events: auto; }
.cn-people-item.has-quick-ban:hover > .cn-row, .cn-people-item.has-quick-ban:focus-within > .cn-row { padding-right: 88px; }
@media (hover: none) { .cn-quick-ban { opacity: 1; pointer-events: auto; } .cn-people-item.has-quick-ban > .cn-row { padding-right: 88px; } }
@media (prefers-reduced-motion: reduce) { .cn-quick-ban { transition: none; } }
.cn-row-name { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 0; min-width: 0; }
.cn-row-name strong { overflow: hidden; text-overflow: ellipsis; }
.cn-row-top { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
.cn-row-top strong { font-size: 15px; font-weight: 600; }
.cn-time { font-size: 12px; color: var(--muted); flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.cn-preview {
  display: block; font-size: 13px; color: var(--muted); margin-top: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* Chats inbox: collapsible sections, chevron rows, floating + button. */
.cn-inbox { padding-bottom: 96px; }
.cn-inbox-section + .cn-inbox-section { margin-top: 8px; }
.cn-inbox-heading { margin: 0; }
.cn-inbox-heading button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 8px 0 0;
  border: 0; background: transparent; color: var(--muted); cursor: pointer;
  font: 600 13px/1 var(--font);
}
.cn-inbox-heading button:hover { color: var(--text); }
.cn-inbox-heading button > span:first-of-type { color: var(--text); }
.cn-inbox-count { font-variant-numeric: tabular-nums; }
.cn-inbox-chevron { width: 16px; height: 16px; transition: transform .15s ease; }
.cn-inbox-chevron.is-closed { transform: rotate(-90deg); }
.cn-inbox .cn-row { min-height: 64px; padding: 10px 4px 10px 0; gap: 12px; border-radius: 0; }
.cn-inbox .cn-row + .cn-row::before { left: 0; right: 0; opacity: 1; }
.cn-inbox .cn-row-avatar > .cn-avatar { width: 36px; height: 36px; font-size: 12px; }
/* A round avatar for a person, a rounded square for a group, as in the chat. */
.cn-inbox .cn-row-avatar > .cn-avatar.is-group { border-radius: 10px; }
.cn-inbox .cn-row-top strong { font-weight: 500; }
.cn-inbox .cn-preview { font-size: 13px; margin-top: 2px; }
/* Unread chats: a stronger name and preview, and the count on the avatar. */
.cn-inbox .cn-row.is-unread .cn-row-top strong { font-weight: 600; }
.cn-inbox .cn-row.is-unread .cn-preview { font-weight: 500; color: var(--text); }
.cn-row-avatar { position: relative; display: inline-flex; flex: 0 0 auto; }
/* Unread count as a small round badge on the avatar's top-right corner. */
.cn-row-avatar .cn-unread-count {
  position: absolute; right: -4px; top: -4px;
  min-width: 14px; height: 14px; padding: 0 2px; border-radius: 999px;
  background: var(--accent-fill, var(--accent)); color: var(--accent-fg);
  border: 2px solid var(--bg); box-sizing: content-box; font: 650 10px/1 var(--font); /* compact badge: below the 12px floor by design */
}
.cn-row-end { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; align-self: center; }
/* Counts are a detail: a small solid badge, the same as the shell's bell. */
.cn-unread-count {
  min-width: 22px; height: 22px; padding: 0 6px; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--accent-fill, var(--accent)); color: var(--accent-fg);
  font: 600 12px/1 var(--font); font-variant-numeric: tabular-nums;
}
.cn-row-chevron { width: 16px; height: 16px; color: var(--muted); }
.cn-fab-wrap {
  position: fixed; z-index: 30;
  right: max(24px, calc((100% - 712px) / 2));
  bottom: calc(20px + var(--mobius-safe-bottom, 0px));
  display: flex; flex-direction: column; align-items: flex-end; gap: 10px;
}
.cn-fab {
  width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer;
  background: var(--cn-strong); color: var(--cn-strong-fg);
  transition: filter .14s ease, transform .1s ease;
}
.cn-fab svg { width: 24px; height: 24px; transition: transform .18s ease; }
.cn-fab[aria-expanded="true"] svg { transform: rotate(45deg); }
.cn-fab:hover { background: color-mix(in srgb, var(--cn-strong) 86%, var(--cn-strong-fg)); }
.cn-fab:active { transform: scale(.94); }
.cn-directory-error { padding: 12px 0; color: var(--muted); font-size: 13px; line-height: 20px; }
.cn-directory-error p { margin: 0 0 8px; }
.cn-search-status { margin: 10px 0 0; font-size: 13px; color: var(--muted); }
.cn-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.cn-dialog-head .cn-sheet-title { margin: 0; }

.cn-people-search { margin: 8px 0; }

/* ── Thread ─────────────────────────────────────────────────────────────── */
.cn-thread { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.cn-thread-bar {
  --cn-inset: var(--m-space-6, 24px);
  flex: 0 0 auto; position: relative; z-index: 5;
  display: flex; align-items: center; gap: 10px;
  min-height: 48px; padding: 0 var(--cn-inset) 8px; background: var(--bg);
}
/* The line spans the content, like the app header's, not the window. */
.cn-thread-bar::after {
  content: ""; position: absolute; inset: auto var(--cn-inset) 0; height: 1px;
  background: var(--border-light, var(--border));
}
/* "‹ Chats" back link on its own line above the chat's name. */
.cn-thread-back-row { flex: 0 0 auto; padding: 0 var(--m-space-6, 24px); }
.cn-thread-person { min-width: 0; }
.cn-thread-name { display: flex; align-items: center; gap: 6px; min-width: 0; }
.cn-thread-name .cn-person-name {
  min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
.cn-encryption-indicator {
  display: inline-flex; align-items: center; justify-content: center;
  flex: 0 0 auto; color: var(--muted);
}
.cn-encryption-indicator svg { width: 14px; height: 14px; }
.cn-thread-msgs {
  flex: 1; min-height: 0; overflow-y: auto; padding: 16px var(--m-space-6, 24px);
  display: flex; flex-direction: column; gap: 8px;
}
.cn-message-log { display: flex; flex-direction: column; gap: 8px; container-type: inline-size; }
.cn-history-more {
  position: relative; align-self: center; min-height: 36px; padding: 0 16px; margin-bottom: 4px;
  border: 1px solid var(--border); border-radius: var(--m-radius-control, 8px);
  background: transparent; color: var(--muted); font: 500 13px/1.2 var(--font); white-space: nowrap; cursor: pointer;
}
.cn-history-more:hover:not(:disabled) { color: var(--text); border-color: var(--muted); }
.cn-history-more:disabled { opacity: 0.65; cursor: wait; }
.cn-request-panel {
  width: 100%; margin: 0 0 10px; padding: 16px;
  border: 1px solid var(--border-light, var(--border)); border-radius: var(--m-radius-card, 12px); background: var(--surface);
  box-shadow: none;
}
.cn-request-panel strong { display: block; font-size: 14px; line-height: 20px; font-weight: 600; }
.cn-request-panel p {
  margin: 2px 0 0; color: var(--muted); font-size: 13px; line-height: 20px;
  overflow-wrap: anywhere;
}
.cn-request-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.cn-request-error { color: var(--danger-text, var(--danger)) !important; }
.cn-request-quiet {
  flex: 0 0 auto; padding: 16px 20px max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--border); color: var(--muted);
  background: var(--bg); text-align: center; font-size: 13px; line-height: 1.5;
}
.cn-day { display: flex; justify-content: center; margin: 8px 0 4px; }
.cn-day span { color: var(--muted); font-size: 12px; line-height: 16px; font-weight: 500; }
.cn-bubble-row { display: flex; align-items: flex-end; gap: 8px; max-width: 86%; align-self: flex-start; }
.cn-bubble-row .cn-bubble { max-width: 100%; align-self: auto; }
.cn-bubble-row .cn-avatar { margin-bottom: 2px; }
.cn-bubble-row.no-avatar { padding-left: 38px; }
.cn-tick { display: inline-flex; vertical-align: -2px; margin-left: 4px; }
.cn-tick svg { width: 12px; height: 12px; }
.cn-author {
  font-size: 12px; font-weight: 500; color: var(--muted);
  margin: 3px 0 -3px 48px; align-self: flex-start;
}
.cn-bubble {
  max-width: 80%; font-size: 15px; line-height: 1.42; padding: 10px 14px;
  border-radius: var(--m-radius-dialog, 16px); background: var(--surface); color: var(--text); align-self: flex-start;
  border: 1px solid color-mix(in srgb, var(--text) 14%, transparent);
  white-space: pre-wrap;
}
/* Every bubble shares one dark, outlined, fully rounded look; only the side differs. */
.cn-bubble.is-mine { align-self: flex-end; }
.cn-bubble-time {
  display: block; margin-top: 3px; font-size: 11px; opacity: 0.62; text-align: right;
  user-select: none; -webkit-user-select: none;
}
.cn-bubble.is-failed { border-color: var(--danger); }
/* Readable text beside a danger icon. The 44px target reaches into the 8px
   list gaps on both sides but never over the bubble or reply button. */
.cn-failed-note {
  appearance: none; border: 0; background: transparent; padding: 0 4px;
  min-height: 44px; display: inline-flex; align-items: center; gap: 4px;
  font: inherit; font-size: 12px; font-weight: 500; color: var(--text); cursor: pointer;
  align-self: flex-end; margin: -8px 0;
}
.cn-failed-note svg { width: 14px; height: 14px; flex: 0 0 auto; color: var(--danger); }
.cn-failed-note:disabled { cursor: default; opacity: 0.65; }
.cn-delivery-note { display: flex; flex-direction: column; align-items: flex-end; align-self: flex-end; max-width: min(100%, 440px); }
.cn-delivery-note .cn-failed-note { margin: 0; }
.cn-delivery-reason { color: var(--muted); font-size: 14px; line-height: 1.45; padding: 0 8px 6px; text-align: right; overflow-wrap: anywhere; }
.cn-message-line {
  width: 92%; display: flex; align-items: flex-end; gap: 6px; align-self: flex-start;
}
.cn-message-line.is-mine { align-self: flex-end; justify-content: flex-end; }
.cn-message-avatar { width: 30px; min-width: 30px; min-height: 1px; display: flex; align-items: flex-end; }
.cn-message-avatar .cn-avatar { margin-bottom: 2px; }
.cn-message-line > .cn-bubble { align-self: auto; max-width: calc(100% - 50px); }
.cn-message-line.is-theirs > .cn-bubble { max-width: calc(100% - 86px); }
.cn-bubble-copy {
  display: block; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere;
  user-select: text; -webkit-user-select: text; cursor: text;
}
.cn-bubble-copy * { user-select: text; -webkit-user-select: text; }
.cn-bubble-copy a { color: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.cn-bubble-copy a:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.cn-bubble.has-attachment {
  width: min(68vw, 340px); padding: 4px; overflow: hidden;
}
.cn-bubble.has-attachment .cn-bubble-copy { padding: 5px 8px 2px; }
.cn-bubble.has-attachment .cn-bubble-time { padding: 0 7px 3px; }
.cn-bubble-reply {
  width: 44px; height: 44px; flex: 0 0 auto; border: 0; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: transparent; color: var(--muted); cursor: pointer;
  opacity: 0; pointer-events: none; transition: opacity 0.14s ease, background 0.14s ease;
}
.cn-bubble-reply svg { width: 17px; height: 17px; }
.cn-message-line.is-mine .cn-bubble-reply { order: -1; }
.cn-message-line:hover .cn-bubble-reply,
.cn-bubble-reply:focus-visible { opacity: 1; pointer-events: auto; }
.cn-bubble-reply:hover { background: var(--surface-2, var(--surface)); color: var(--text); }
.cn-bubble-actions { display: flex; align-items: center; flex: 0 0 auto; }
.cn-message-line.is-mine .cn-bubble-actions { order: -1; }
.cn-bubble-react[aria-expanded="true"] { opacity: 1; pointer-events: auto; color: var(--text); background: var(--cn-sel); }
/* Reactions get their own line, tucked under the bubble and indented past
   the avatar column; the 44px chips reach into the gap above. */
.cn-message-reactions {
  flex: 0 0 auto; gap: 2px; width: 92%; align-self: flex-start;
  margin: -12px 0 -4px; padding-left: 36px;
}
.cn-message-reactions.is-mine { align-self: flex-end; justify-content: flex-end; padding-left: 0; }
/* An unconfirmed reaction's retry sits on the reacted message's side. */
.cn-reaction-note.is-theirs { align-self: flex-start; align-items: flex-start; padding-left: 36px; }
.cn-reaction-note.is-theirs .cn-delivery-reason { text-align: left; }
.cn-reaction-note.is-theirs .cn-failed-note { align-self: flex-start; }
/* Its own width, so a one-word bubble still gets a full grid of choices. */
/* Chat messages: the full picker opens in the middle of the screen, fully visible. */
.cn-message-reactions .cn-reaction-picker {
  position: fixed; inset: 0; z-index: 120; margin: auto;
  width: min(340px, calc(100vw - 32px)); max-width: none; height: max-content; max-height: min(70vh, 520px);
  overflow-y: auto; overscroll-behavior: contain;
}
.cn-message-reactions .cn-reaction-grid { grid-template-columns: repeat(auto-fill, 44px); }
.cn-quote {
  margin: 0 0 7px; padding: 7px 9px; min-width: 0;
  border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface);
  color: var(--text); white-space: normal;
  user-select: text; -webkit-user-select: text; cursor: text;
}
.cn-bubble.has-attachment .cn-quote { margin: 3px 3px 5px; }
.cn-quote strong, .cn-quote span { display: block; min-width: 0; }
.cn-quote strong { font-size: 12px; line-height: 1.3; font-weight: 600; }
.cn-quote span {
  margin-top: 2px; font-size: 12px; line-height: 1.35;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: 0.78;
}
.cn-file-input { display: none; }
.cn-reply-target button {
  width: 44px; height: 44px; border: 0; border-radius: 50%; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
  background: transparent; color: var(--muted);
}
.cn-reply-target button:hover {
  background: color-mix(in srgb, var(--text) 7%, transparent); color: var(--text);
}
.cn-reply-target button svg { width: 18px; height: 18px; }
.cn-reply-target {
  min-height: 62px; margin: 9px 12px 0; padding: 7px 5px 7px 12px;
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border); border-radius: var(--m-radius-card, 12px);
  background: var(--surface);
}
.cn-reply-target-copy { min-width: 0; flex: 1; }
.cn-reply-target-copy strong, .cn-reply-target-copy span { display: block; }
.cn-reply-target-copy strong { color: var(--text); font-size: 12px; font-weight: 600; }
.cn-reply-target-copy span {
  margin-top: 3px; color: var(--muted); font-size: 12.5px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* Image attachments: neutral while loading, never animated. */
.cn-media {
  position: relative; display: block; width: 100%; min-height: 44px; padding: 0;
  overflow: hidden; border: 0; background: var(--surface-2, var(--surface)); color: var(--muted);
  cursor: zoom-in;
}
.cn-media:disabled { cursor: default; }
.cn-media.is-transparent { background: transparent; }
.cn-media img {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover;
}
.cn-media-state { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.cn-media-state svg { width: 24px; height: 24px; opacity: 0.55; }
.cn-media.is-gif { cursor: pointer; }
/* Over the picture itself, so it keeps its own colours in every theme. */
.cn-media-gif {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  display: flex; align-items: center; gap: 7px; padding: 11px 17px 11px 14px;
  border: 2px solid rgba(255,255,255,0.9); border-radius: 999px;
  background: rgba(0,0,0,0.62); color: #fff;
  font: 750 15px/1 var(--font); letter-spacing: .03em; pointer-events: none;
}
.cn-media-gif svg { width: 23px; height: 23px; margin: -3px -3px -3px -4px; flex: 0 0 auto; }
.cn-media-gif .cn-spinner { width: 17px; height: 17px; flex: 0 0 auto; border-color: rgba(255,255,255,0.3); border-top-color: #fff; }
/* A gallery tile and a message crop their still; the playing GIF shows whole. */
.cn-gallery-item .cn-media-playing, .cn-message-image .cn-media-playing { object-fit: contain; }
.cn-message-image { max-height: 320px; border-radius: var(--m-radius-card, 12px); }
.cn-board-image { max-height: 520px; margin-top: 12px; border-radius: var(--m-radius-card, 12px); }
.cn-board-image img { object-fit: contain; }
/* A GIF fills the post's width; only one taller than the screen gets narrower. */
.cn-board-image.is-gif { width: min(100%, calc(80vh * var(--media-ratio))); min-width: 112px; max-height: 80vh; }

/* Multi-image board gallery */
.cn-gallery {
  display: grid; gap: 3px; margin-top: 12px;
  border-radius: var(--m-radius-card, 12px); overflow: hidden;
  grid-template-columns: 1fr 1fr;
}
.cn-gallery-item { aspect-ratio: 1 / 1; }
.cn-gallery-3 .cn-gallery-item:first-child { grid-column: 1 / -1; aspect-ratio: 2 / 1; }

/* Selected-image tray in the composer */
.cn-selected-gallery {
  display: flex; align-items: center; gap: 8px;
  min-width: 0; max-width: 100%; overflow-x: auto;
  margin: 0; padding: 2px 6px 4px; scrollbar-width: none;
}
.cn-selected-gallery::-webkit-scrollbar { display: none; }
.cn-selected-thumb {
  position: relative; width: 96px; height: 96px; border-radius: var(--m-radius-card, 12px);
  overflow: hidden; background: var(--surface-2, var(--surface));
  border: 1px solid var(--border); flex: 0 0 auto;
}
.cn-selected-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cn-selected-preview {
  width: 100%; height: 100%; padding: 0; border: 0; background: transparent; cursor: zoom-in;
}
.cn-selected-remove {
  position: absolute; top: 0; right: 0; width: 44px; height: 44px;
  padding: 0; border: 0; cursor: pointer; background: transparent; color: #fff;
  display: flex; align-items: center; justify-content: center;
}
.cn-selected-remove::before {
  content: ''; position: absolute; top: 4px; right: 4px; width: 20px; height: 20px;
  border-radius: 50%; background: rgba(0, 0, 0, 0.6);
}
.cn-selected-remove svg { position: absolute; top: 7.5px; right: 7.5px; width: 13px; height: 13px; }
.cn-selected-remove:hover::before { background: rgba(0, 0, 0, 0.8); }
.cn-selected-remove:disabled { opacity: .42; cursor: default; }
.cn-selected-preview:focus-visible, .cn-selected-remove:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; border-radius: 13px; }

/* Message hover toolbar: recent reactions, all reactions, Reply, More. */
.cn-message-line { position: relative; outline: none; }
.cn-bubble-wrap { position: relative; display: flex; min-width: 0; max-width: 80%; }
.cn-bubble-wrap > .cn-bubble { max-width: 100%; min-width: 0; }
.cn-msg-toolbar {
  position: absolute; z-index: 8; top: -22px; display: flex; align-items: center; gap: 2px; padding: 3px;
  border: 1px solid var(--border); border-radius: 12px; background: var(--m-menu-fill, var(--surface));
  box-shadow: 0 6px 18px color-mix(in srgb, #000 30%, transparent);
  opacity: 0; pointer-events: none; transition: opacity .12s ease;
}
/* Both grow inward from the conversation's edge, so they never leave it: yours
   from the bubble's top-right, theirs from the start of the message row (the
   row, not the bubble, positions it) and never wider than the conversation. */
.cn-message-line.is-theirs .cn-bubble-wrap { position: static; }
.cn-message-line.is-theirs .cn-msg-toolbar { left: 0; width: max-content; max-width: 100cqw; flex-wrap: wrap; }
.cn-message-line.is-mine .cn-msg-toolbar { right: 10px; }
.cn-message-line.is-mine .cn-msg-menu { left: auto; right: 0; }
.cn-message-line.is-mine .cn-msg-toolbar .cn-bubble-reply { order: 0; }
.cn-message-line:hover .cn-msg-toolbar, .cn-message-line:focus-within .cn-msg-toolbar, .cn-msg-toolbar.is-open {
  opacity: 1; pointer-events: auto;
}
.cn-msg-tool, .cn-msg-toolbar .cn-bubble-reply {
  width: 32px; height: 32px; display: grid; place-items: center; padding: 0; flex: 0 0 auto;
  border: 0; border-radius: 8px; background: transparent; color: var(--muted); cursor: pointer;
  opacity: 1; pointer-events: auto;
}
.cn-msg-tool svg, .cn-msg-toolbar .cn-bubble-reply svg { width: 18px; height: 18px; }
.cn-msg-tool .cn-flat-emoji, .cn-msg-tool img { width: 20px; height: 20px; font-size: 18px; line-height: 1; }
.cn-msg-tool:hover, .cn-msg-toolbar .cn-bubble-reply:hover { background: var(--surface-2, color-mix(in srgb, var(--text) 8%, transparent)); color: var(--text); }
.cn-msg-tool.is-reacted { background: var(--cn-sel); box-shadow: inset 0 0 0 1px var(--cn-focus-edge); }
.cn-msg-tool:focus-visible, .cn-msg-toolbar .cn-bubble-reply:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.cn-msg-tool:disabled { opacity: .45; cursor: default; }
.cn-msg-more { position: relative; display: flex; }
.cn-msg-menu {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 9; min-width: 160px; padding: 4px;
  border: 1px solid var(--m-menu-line, var(--border)); border-radius: 12px; background: var(--m-menu-fill, var(--surface));
  box-shadow: var(--m-menu-shadow, 0 14px 38px rgba(0, 0, 0, .38));
}
.cn-msg-menu button {
  width: 100%; min-height: 36px; display: flex; align-items: center; gap: 8px; padding: 0 10px;
  border: 0; border-radius: 8px; background: transparent; color: var(--text); font: 400 14px var(--font); cursor: pointer; text-align: left;
}
.cn-msg-menu button svg { width: 16px; height: 16px; color: var(--muted); }
.cn-msg-menu button:hover, .cn-msg-menu button:focus-visible { background: color-mix(in srgb, var(--text) 8%, transparent); outline: none; }
.cn-bubble-edited { margin-right: 6px; font-style: italic; opacity: .8; }
/* While you edit a message, its toolbar steps aside. */
.cn-message-line.is-editing .cn-msg-toolbar { display: none; }
.cn-bubble-editor { display: flex; flex-direction: column; gap: 6px; min-width: min(320px, 60vw); }
.cn-bubble-editor textarea {
  width: 100%; resize: none; max-height: 45vh; overflow-y: auto; padding: 8px 10px; border-radius: 12px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: color-mix(in srgb, var(--bg) 55%, transparent); color: var(--text);
  font: inherit; font-size: 16px; line-height: 1.4; white-space: pre-wrap;
}
.cn-bubble-editor textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.cn-bubble-editor-actions { display: flex; justify-content: flex-end; align-items: center; gap: 0; margin-bottom: -4px; }
.cn-edit-icon {
  position: relative; width: 30px; height: 32px; display: grid; place-items: center; padding: 0; cursor: pointer;
  border: 0; background: transparent; color: inherit;
}
/* The visible circle stays small; on touch the button keeps a 44px target around it. */
.cn-edit-icon::before {
  content: ""; position: absolute; left: 50%; top: 50%; width: 26px; height: 26px; transform: translate(-50%, -50%);
  border-radius: 50%; background: color-mix(in srgb, var(--text) 12%, transparent);
}
.cn-edit-icon svg { position: relative; width: 15px; height: 15px; }
.cn-edit-icon:hover::before { background: color-mix(in srgb, var(--text) 20%, transparent); }
.cn-edit-icon.is-save:hover::before { background: var(--text); opacity: .85; }
.cn-edit-icon.is-save { color: var(--bg); }
.cn-edit-icon.is-save::before { background: var(--text); }
.cn-edit-icon:disabled { opacity: .5; cursor: default; }
.cn-edit-icon:focus-visible { outline: none; }
.cn-edit-icon:focus-visible::before { outline: 2px solid var(--accent); outline-offset: 2px; }
/* On touch each button stays 44px tall; the tap areas of the two side-by-side icons
   overlap a little so the circles sit close together. */
@media (hover: none) { .cn-edit-icon { width: 44px; height: 44px; margin: 0 -6px; } }
/* A message being edited gets more room around its editor. */
.cn-bubble.is-editing { padding: 14px 16px 12px; }
.cn-bubble-editor-error { margin: 0; font-size: 13px; color: var(--danger-text, var(--danger)); }
/* A quiet ink edge on the message being pointed at (or whose toolbar is open). */
.cn-bubble-wrap > .cn-bubble { transition: box-shadow .15s ease; }
.cn-message-line:hover .cn-bubble, .cn-message-line:focus-within .cn-bubble, .cn-bubble-wrap:has(.cn-msg-toolbar.is-open) .cn-bubble {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--text) 24%, transparent);
}
@media (prefers-reduced-motion: reduce) { .cn-msg-toolbar, .cn-bubble-wrap > .cn-bubble { transition: none; } }
@media (hover: none) {
  .cn-msg-tool, .cn-msg-toolbar .cn-bubble-reply { width: 44px; height: 44px; }
}

/* ── People / profile ───────────────────────────────────────────────────── */
.cn-people-list { margin-top: 6px; }
.cn-profile-head {
  display: flex; flex-direction: column; align-items: center; text-align: center;
  gap: 11px; padding: 4px 0 6px;
}
.cn-profile-name { font-size: 18px; line-height: 24px; font-weight: 600; margin: 0; }
.cn-profile-copy { min-width: 0; }
.cn-bio { font-size: 14px; line-height: 1.5; margin: 8px auto 0; max-width: 400px; text-align: center; }
.cn-profile-tenure {
  margin: 2px 0 0; color: var(--muted); font-size: 12px; line-height: 1.45;
}
.cn-profile-apps { margin-top: 18px; }
.cn-profile-section-title {
  margin: 0 0 6px; font-size: 14px; font-weight: 740; letter-spacing: -0.01em;
}
.cn-profile-app-row {
  display: flex; align-items: center; gap: 11px; min-height: 52px; padding: 8px 2px;
}
.cn-profile-app-row + .cn-profile-app-row {
  border-top: 1px solid color-mix(in srgb, var(--border) 72%, transparent);
}
.cn-profile-app-initial {
  width: 34px; height: 34px; border-radius: 9px; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  background: var(--surface-2);
  color: var(--text); font-size: 14px; font-weight: 760;
}
.cn-profile-app-copy { min-width: 0; display: flex; flex: 1; flex-direction: column; gap: 2px; }
.cn-profile-app-copy strong {
  overflow: hidden; color: var(--text); font-size: 13.5px; font-weight: 710;
  white-space: nowrap; text-overflow: ellipsis;
}
.cn-profile-app-copy > span {
  overflow: hidden; color: var(--muted); font-size: 12px;
  white-space: nowrap; text-overflow: ellipsis;
}

/* ── Header navigation; each viewport owns its presentation ────────────── */
.cn-nav {
  flex: 0 0 auto; display: flex; align-items: center;
}
.cn-nav-wide { display: none; }
.cn-nav-item {
  flex: 1; min-height: 56px; border: 0; background: transparent; border-radius: var(--m-radius-control, 8px);
  color: var(--muted); display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 3px; font-size: 13px; font-weight: 500; font-family: var(--font); cursor: pointer;
  position: relative; transition: color 0.15s ease;
}
.cn-nav-item svg { width: 26px; height: 26px; }
.cn-nav-item:hover { color: var(--text); }
.cn-nav-item.is-active { color: var(--text); font-weight: 600; }
/* A 44px target that draws a 36px selected pill. */
.cn-nav-item::before { content: ''; position: absolute; inset: 4px 0; border-radius: var(--m-radius-control, 8px); }
.cn-nav-item > svg, .cn-nav-item > .cn-tab-label { position: relative; }
.cn-nav-item.is-active::before { background: var(--cn-sel); }
@media (hover: hover) { .cn-nav-item:not(.is-active):hover::before { background: var(--cn-wash); } }
.cn-badge {
  position: absolute; top: 5px; right: calc(50% - 22px);
  min-width: 16px; height: 16px; padding: 0 4px;
  border-radius: 8px; background: var(--accent-fill, var(--accent)); color: var(--accent-fg);
  font-size: 10px; font-weight: 600; display: flex; align-items: center; justify-content: center;
}
.cn-nav-dot {
  position: absolute; top: 7px; right: calc(50% - 16px);
  width: 9px; height: 9px; border-radius: 50%; background: var(--accent);
  box-shadow: none;
}

.cn-header-chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ── First-use and community context ────────────────────────────────────── */
.cn-notice { margin: 12px 0; }
.cn-join-note { margin: 0 auto 12px; max-width: 340px; text-align: center; color: var(--muted); font-size: 12px; line-height: 16px; }
.cn-inline-error {
  margin: 8px 0 12px; color: var(--danger-text, var(--danger)); font-size: 13px; line-height: 1.45;
}
.cn-intent-status {
  margin: 12px 0 0; color: var(--muted); font-size: 12px; line-height: 1.4;
}
/* Sheets that hold their own menus or pickers stay in the page (a native dialog
   would cover those); they wear the kit dialog's look. */
.cn-scrim {
  position: fixed; inset: 0; z-index: 100;
  display: flex; align-items: flex-end; justify-content: center;
  padding: 24px 0 0; background: var(--m-backdrop, rgba(0, 0, 0, .4));
}
.cn-sheet {
  width: 100%; max-width: 480px; max-height: 100%; overflow-y: auto; outline: none;
  padding: 16px 16px max(16px, var(--mobius-safe-bottom, 0px));
  background: var(--m-dialog-fill, var(--surface)); color: var(--text);
  border: 1px solid var(--m-dialog-line, var(--border)); border-bottom: 0;
  border-radius: var(--m-radius-sheet, 16px) var(--m-radius-sheet, 16px) 0 0;
  box-shadow: var(--m-dialog-shadow, 0 30px 80px -24px rgba(0, 0, 0, .6));
  animation: cn-sheet-up 0.14s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.cn-sheet-title { margin: 0 0 8px; font-size: 18px; line-height: 24px; font-weight: 600; }
.cn-sheet-body { margin: 0 0 12px; font-size: 14px; line-height: 20px; color: var(--muted); }
.cn-sheet-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; margin-top: 16px; }
@keyframes cn-sheet-up {
  from { transform: translateY(12px); opacity: 0.85; }
  to { transform: none; opacity: 1; }
}
/* Full-app image viewer. */
.cn-lightbox {
  position: absolute; inset: 0; z-index: 300;
  display: flex; align-items: center; justify-content: center;
  padding: max(18px, env(safe-area-inset-top)) 14px max(18px, env(safe-area-inset-bottom));
  background: rgba(5, 5, 8, 0.9); animation: cn-lightbox-in 0.16s ease-out both;
}
.cn-lightbox-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  padding: max(18px, env(safe-area-inset-top)) 14px max(76px, env(safe-area-inset-bottom));
  touch-action: none; cursor: zoom-in;
}
.cn-lightbox-stage.is-zoomed { cursor: grab; }
.cn-lightbox-stage.is-zoomed:active { cursor: grabbing; }
.cn-lightbox-stage > img {
  max-width: 100%; max-height: 100%; object-fit: contain; display: block;
  border-radius: 10px; user-select: none; will-change: transform;
  animation: cn-lightbox-image-in 0.16s ease-out both;
}
.cn-lightbox-close {
  position: absolute; z-index: 2; top: max(12px, env(safe-area-inset-top)); right: 12px;
  width: 46px; height: 46px; border: 1px solid rgba(255,255,255,0.2); border-radius: 50%;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
  background: rgba(18,18,22,0.82); color: #fff;
}
.cn-lightbox-close:hover { background: rgba(42,42,48,0.92); }
.cn-lightbox-close svg { width: 21px; height: 21px; }
.cn-lightbox-controls {
  position: absolute; z-index: 2; left: 50%; bottom: max(14px, env(safe-area-inset-bottom));
  transform: translateX(-50%); display: flex; align-items: center; gap: 2px;
  padding: 4px; border: 1px solid rgba(255,255,255,0.18); border-radius: 25px;
  background: rgba(18,18,22,0.86); color: #fff;
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
}
.cn-lightbox-controls button {
  min-width: 44px; height: 44px; padding: 0 10px; border: 0; border-radius: 22px;
  display: flex; align-items: center; justify-content: center;
  background: transparent; color: inherit; cursor: pointer; font: 650 12px var(--font);
}
.cn-lightbox-controls button:hover { background: rgba(255,255,255,0.1); }
.cn-lightbox-controls button:disabled { opacity: .35; cursor: default; }
.cn-lightbox-controls svg { width: 19px; height: 19px; }
.cn-lightbox-reset { min-width: 58px !important; font-variant-numeric: tabular-nums; }
.cn-lightbox-gallery {
  position: absolute; z-index: 2; top: max(12px, var(--mobius-safe-top, 0px)); left: 12px;
  display: flex; align-items: center; gap: 4px; padding: 2px;
  border: 1px solid rgba(255,255,255,.2); border-radius: 25px;
  background: rgba(18,18,22,.9); color: #fff;
}
.cn-lightbox-gallery button, .cn-lightbox-status button {
  min-width: 44px; min-height: 44px; border: 0; border-radius: 22px;
  background: transparent; color: inherit; cursor: pointer;
}
.cn-lightbox-gallery button:hover, .cn-lightbox-status button:hover { background: rgba(255,255,255,.1); }
.cn-lightbox-gallery button:disabled { opacity: .35; cursor: default; }
.cn-lightbox-gallery svg { width: 22px; height: 22px; }
.cn-lightbox-gallery span { min-width: 44px; text-align: center; font: 650 14px var(--font); font-variant-numeric: tabular-nums; }
.cn-lightbox-status { display: grid; gap: 12px; text-align: center; color: #fff; font-size: 16px; }
.cn-lightbox-status button { padding: 0 16px; border: 1px solid rgba(255,255,255,.3); font: inherit; }
.cn-lightbox button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
@keyframes cn-lightbox-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes cn-lightbox-image-in { from { opacity: .7; } to { opacity: 1; } }

/* Board conversations */
.cn-reply-row {
  display: flex; align-items: flex-start; gap: 11px; padding: 13px 2px;
}
.cn-reply-row + .cn-reply-row { border-top: 1px solid color-mix(in srgb, var(--border) 62%, transparent); }
.cn-reply-row.is-pending { opacity: 0.68; }
.cn-reply-copy { flex: 1; min-width: 0; }
.cn-reply-image { max-width: 100%; max-height: 180px; margin-top: 6px; border-radius: 10px; }
.cn-reply-image img { object-fit: contain; }
.cn-reply-meta { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.cn-reply-meta strong { font-size: 13px; font-weight: 600; }
.cn-reply-copy p {
  margin: 4px 0 0; font-size: 14px; line-height: 1.48; white-space: pre-wrap;
}
.cn-reply-composer {
  flex: 0 0 auto; display: flex; padding-top: 12px;
}

/* A 44px touch target around the 36px control. */
@media (any-pointer: coarse) {
  :is(.cn-history-more)::after { content: ''; position: absolute; inset: -5px 0; }
}
.cn-reply-join { margin: 10px 0 0; }
/* Messages sit above the message box, not on it. */
.cn-root ~ .m-toasts { --m-bottom-nav-h: 56px; }

/* mobius-ui:Spinner v1 — keep in sync; library candidate. */
@keyframes cn-spin { to { transform: rotate(360deg); } }
.cn-spinner {
  width: 26px; height: 26px; border-radius: 50%;
  border: 2.5px solid color-mix(in srgb, var(--accent) 18%, transparent); border-top-color: var(--accent);
  animation: cn-spin 0.8s linear infinite;
}
@media (prefers-reduced-motion: reduce) { .cn-spinner { animation: none; } }
/* /mobius-ui:Spinner */
.cn-center { display: flex; align-items: center; justify-content: center; padding: 48px 0; }
.cn-history-loading { flex-direction: column; gap: 10px; color: var(--muted); font-size: 13px; }

/* mobius-ui:Focus v1 — keep in sync; library candidate. Required once per app. */
:where(button, a, input, textarea, select, summary, [role="button"],
       [tabindex]:not([tabindex="-1"])):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
/* /mobius-ui:Focus */

/* mobius-ui:ReducedMotion v1 — keep in sync; library candidate. Required once per app. */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
/* /mobius-ui:ReducedMotion */

/* The same width at which the kit's dialogs move from the bottom to the middle. */
@media (min-width: 521px) {
  .cn-scrim { align-items: center; padding: 24px; }
  .cn-sheet { border-bottom: 1px solid var(--m-dialog-line, var(--border)); border-radius: var(--m-radius-dialog, 16px); max-height: min(85vh, 760px); }
}
@media (min-width: 720px) {
  .cn-nav-mobile { display: none; }
  /* The kit's header with its row filled: the tabs follow the name and the
     account keeps the far edge. */
  .cn-header::after { content: ""; position: absolute; left: var(--cn-edge); right: var(--cn-edge); bottom: 0; height: 1px; background: var(--border); }
  .cn-header .m-app-header__lead { flex: 0 0 auto; }
  .cn-header .m-app-header__actions { flex: 1 1 0; align-self: stretch; }
  /* News tabs, as in the App Store: plain text on the header's hairline, a 2px
     underline inset to the label. */
  .cn-nav-wide { display: flex; align-self: stretch; align-items: stretch; gap: 6px; margin: -8px auto -8px 14px; }
  .cn-nav-wide .cn-nav-item {
    flex: 0 0 auto; min-height: 44px; padding: 0 8px; flex-direction: row; gap: 7px;
    border-radius: 0; background: none; font: 600 14px/1 var(--font);
  }
  .cn-nav-wide .cn-nav-item > svg, .cn-nav-wide .cn-nav-item::before { display: none; }
  .cn-nav-wide .cn-nav-item::after {
    content: ""; position: absolute; left: 8px; right: 8px; bottom: 0; z-index: 1; height: 2px;
    border-radius: 2px 2px 0 0;
  }
  .cn-nav-wide .cn-nav-item.is-active::after { background: currentColor; }
  .cn-nav-wide .cn-nav-item:focus-visible { outline-offset: -4px; border-radius: 8px; }
  /* Counts and dots follow the label instead of sitting on an icon. */
  .cn-nav-wide :is(.cn-badge, .cn-nav-dot) { position: static; order: 1; }
  .cn-nav-wide .cn-badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; font-size: 12px; }
  .cn-nav-wide .cn-nav-dot { width: 7px; height: 7px; }
  .cn-header-chip { font-size: 14px; font-weight: 600; }
  .cn-scroll { padding-bottom: 32px; }
  .cn-thread-bar { --cn-inset: max(24px, calc((100% - 712px) / 2)); }
  .cn-thread-back-row { padding-inline: max(24px, calc((100% - 712px) / 2)); }
  .cn-thread-msgs { padding-inline: max(24px, calc((100% - 712px) / 2)); }
}

@media (max-width: 480px) {
  /* Name on the first line, time under it: a long name keeps its room. */
  .cn-post-head { flex-wrap: wrap; row-gap: 0; }
  .cn-post-head .cn-person { max-width: 100%; }
  .cn-post-time { flex: 0 0 100%; margin-left: 0; line-height: 16px; }
  .cn-profile-preview { grid-template-columns: 1fr; }
  .cn-profile-preview-actions { padding-right: 0; }
  .cn-reaction-grid { grid-template-columns: repeat(5, 44px); }
  .cn-inline-thread { max-height: min(340px, 46vh); }
}
@media (max-width: 360px) {
  .cn-reaction-grid { grid-template-columns: repeat(4, 44px); }
  /* All seven of your own message's actions fit in one row. */
  .cn-message-line.is-mine .cn-msg-toolbar { right: 0; gap: 0; }
}
@media (max-width: 351px) {
  .cn-message-line.is-mine :is(.cn-msg-tool, .cn-bubble-reply) { width: 39px; }
}

/* Member picker rows */
.cn-member-row {
  display: flex; align-items: center; gap: 11px; min-height: 48px;
  padding: 6px 2px; cursor: pointer;
  border-bottom: 1px solid var(--border-light, var(--border));
}
.cn-member-row input[type="checkbox"] {
  width: 18px; height: 18px; accent-color: var(--accent-fill, var(--accent)); flex: 0 0 auto;
}
.cn-member-row .cn-row-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }

/* The group task keeps its action visible while a long directory scrolls. */
.cn-group-create { display: flex; flex-direction: column; overflow: hidden; max-height: min(85dvh, 720px); }
.cn-group-create-body { overflow-y: auto; min-height: 0; margin: 0 -16px; padding: 0 16px 8px; }
.cn-field-label { display: block; font-size: 13px; line-height: 20px; font-weight: 500; margin-bottom: 6px; }
.cn-group-members-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 24px 0 10px; }
.cn-group-members-head h4 { margin: 0; font-size: 14px; }
.cn-group-members-head > span { color: var(--muted); font-size: 13px; }
.cn-group-member-list { margin-top: 10px; }
.cn-new-chat-search { margin: 0 0 8px; flex-shrink: 0; }
/* Filtered results change only the scrolling area,
   not the position of the search field and the action under the thumb. */
.cn-new-chat { height: min(85dvh, 720px); }
.cn-new-chat .cn-group-create-body { flex: 1; }
@media (max-height: 480px) {
  .cn-new-chat { overflow-y: auto; }
  .cn-new-chat .cn-group-create-body { flex: none; overflow: visible; }
}
.cn-new-chat-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.cn-new-chat-toggle { margin-bottom: 4px; }
.cn-group-member-list strong { font-size: 14px; font-weight: 500; }
.cn-group-member-list .cn-meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cn-group-member-list .cn-row { min-height: 52px; padding: 6px 0; gap: 11px; border-radius: 0; }
.cn-group-member-list .cn-row + .cn-row::before { left: 0; right: 0; background: var(--border-light, var(--border)); opacity: 1; }
.cn-group-member-list .cn-row-copy { display: flex; flex-direction: column; gap: 2px; }
.cn-group-status { padding-block: 16px; font-size: 14px; color: var(--muted); }
.cn-group-create-footer { flex-shrink: 0; padding: 12px 16px 0; margin: 0 -16px; border-top: 1px solid var(--border-light, var(--border)); }
.cn-group-create-footer .cn-sheet-actions { margin-top: 0; }
.cn-group-create-footer .cn-directory-error { margin-bottom: 12px; }

.cn-thread-heading { min-width: 0; flex: 1; }
.cn-group-members-line { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cn-thread-heading .cn-person-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cn-group-detail-name { margin: 0 0 8px; font-size: 18px; font-weight: 600; overflow-wrap: anywhere; }
.cn-member-static { cursor: default; }
.cn-group-name-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cn-group-name-row .cn-group-detail-name { margin: 0; min-width: 0; }
.cn-role-tag {
  flex: 0 0 auto; padding: 2px 8px; border-radius: 999px; font-size: 12px; line-height: 16px; font-weight: 500;
  color: var(--muted); background: color-mix(in srgb, var(--text) 9%, transparent);
}
.cn-role-tag.is-admin { color: var(--text); background: var(--cn-sel); }
.cn-member-manage { flex: 0 0 auto; min-height: 44px; }
.cn-member-sheet .cn-member-row { border-bottom: 0; }
.cn-member-action {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 14px 0; border-top: 1px solid color-mix(in srgb, var(--border) 70%, transparent);
}
.cn-member-action p { margin: 0; flex: 1 1 220px; font-size: 14px; line-height: 1.45; color: var(--muted); }
.cn-group-management { display: flex; gap: 8px; flex-wrap: wrap; margin: 24px 0 16px; }
.cn-danger-text { color: var(--danger-text, var(--danger)); }
.cn-group-closed { padding: 18px 24px max(18px, env(safe-area-inset-bottom)); text-align: center; font-size: 13px; line-height: 1.5; color: var(--muted); border-top: 1px solid var(--border); }
.cn-directory-error li { overflow-wrap: anywhere; }

/* One chat-matching composer across the board, replies, DMs and groups.
   Mirrors the Möbius chat composer: one shared size set (44px field on
   phones, 36px on desktop), the flat see-through material with a lit rim,
   a Brain-sized plus, and a compact violet Send disc. */
.cn-thread { position: relative; }
.cn-composer {
  --cn-composer-height: 36px;
  --cn-composer-slot: 32px;
  --cn-composer-icon: 20px;
  --cn-composer-rim: 13%;
  --cn-composer-glass: color-mix(in srgb, var(--surface-2) 60%, transparent);
  --cn-composer-panel: color-mix(in srgb, var(--surface-2) 86%, transparent);
  --cn-composer-ink: color-mix(in srgb, var(--text) 84%, var(--bg));
  display: flex; align-items: flex-end; gap: 6px; width: 100%; max-width: 712px; margin: 0 auto; pointer-events: none;
}
@media (max-width: 620px) {
  .cn-composer { --cn-composer-height: 44px; --cn-composer-slot: 36px; --cn-composer-icon: 22px; }
}
/* The rim and shadows, declared on the two surfaces that draw them, so the
   field's focus (a brighter --cn-composer-rim) reaches its own edge. */
.cn-composer-pill, .cn-composer-attach {
  --cn-composer-edge:
    inset 0 0 0 1px color-mix(in srgb, var(--text) var(--cn-composer-rim), transparent),
    inset 0 1px 0 rgb(255 255 255 / 9%),
    inset 0 -1px 2px rgb(0 0 0 / 12%),
    0 2px 6px rgb(0 0 0 / 16%);
}
.cn-composer-footer {
  --cn-foot-safe: var(--mobius-safe-bottom, 0px);
  position: absolute; z-index: 6; left: 0; right: 0;
  bottom: var(--cn-foot-safe); padding: 8px 12px;
  background: transparent; pointer-events: none; isolation: isolate;
}
/* Clear down to the field's bottom edge, then dissolve into the page only
   through the safe area, as the chat footer does. */
.cn-composer-footer::before {
  content: ""; position: absolute; z-index: -1; pointer-events: none;
  left: 0; right: 0; top: -100px; bottom: calc(0px - var(--cn-foot-safe));
  background: linear-gradient(to bottom,
    transparent calc(100% - var(--cn-foot-safe) - var(--cn-foot-fade, 8px)),
    color-mix(in srgb, var(--bg) 70%, transparent) calc(100% - var(--cn-foot-safe)),
    var(--bg) 100%);
}
/* Desktop pointers keep the field clear of the screen edge, like chat. */
@media (hover: hover) and (pointer: fine) {
  .cn-composer-footer:not(.cn-reply-footer) { padding-bottom: 20px; --cn-foot-fade: 20px; }
}
/* Phones: the field reaches 4px further toward the edges, as in chat. */
@media (max-width: 620px) {
  .cn-composer-footer:not(.cn-reply-footer) { padding-inline: 8px; }
}
.cn-composer-pill {
  --cn-pill-pad: calc((var(--cn-composer-height) - var(--cn-composer-slot)) / 2 - 1px);
  flex: 1; min-width: 0; min-height: var(--cn-composer-height); padding: var(--cn-pill-pad);
  display: flex; align-items: center; gap: 4px;
  border: 1px solid transparent; border-radius: calc(var(--cn-composer-height) / 2);
  background: var(--cn-composer-glass); backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px);
  box-shadow: var(--cn-composer-edge);
  pointer-events: auto; transition: box-shadow .2s;
}
/* Message box inside the People profile sheet. */
.cn-profile-composer { max-width: none; margin-top: 18px; pointer-events: auto; }
.cn-composer-pill:focus-within { --cn-composer-rim: 21%; }
.cn-composer-pill.has-children { flex-direction: column; align-items: stretch; border-radius: 22px; padding-top: 8px; }
.cn-composer-input-line { display: flex; flex: 1; align-items: center; gap: 2px; width: 100%; min-width: 0; min-height: var(--cn-composer-slot); }
.cn-composer-input-line textarea {
  display: block; flex: 1; min-width: 0; min-height: 24px; max-height: min(280px, 40dvh);
  padding: 4px 8px 4px 12px; overflow-y: auto; resize: none;
  background: none; border: 0; border-radius: 0; outline: 0;
  color: var(--text); font: 400 16px/1.45 var(--font); -webkit-tap-highlight-color: transparent;
}
.cn-composer-input-line textarea:focus-visible { outline: none; }
/* A reply composer sits inside its thread's capped, clipped panel: keep its
   draft short enough that the posts above and an attached photo stay reachable. */
.cn-inline-thread .cn-composer-input-line textarea { max-height: min(132px, 35dvh); }
.cn-composer-input-line textarea::placeholder { color: var(--muted); }
.cn-composer-over { margin: 0; padding: 0 12px 6px; color: var(--danger-text, var(--danger)); font: 500 13px/1.3 var(--font); }
/* A compact violet disc in the shared slot (slot minus 2px each side), drawn
   inside a real 44px target whose negative margins keep the slot's footprint.
   The target reaches right only to the field's outer edge; any extra width
   goes left, so the short desktop field never overflows its row. */
.cn-composer-send {
  --cn-send-overhang: calc((44px - var(--cn-composer-slot)) / 2);
  --cn-send-right: min(var(--cn-send-overhang), calc(var(--cn-pill-pad, 0px) + 1px));
  --cn-send-left: calc(2 * var(--cn-send-overhang) - var(--cn-send-right));
  position: relative; width: 44px; height: 44px;
  margin: calc(0px - var(--cn-send-overhang)) calc(0px - var(--cn-send-right)) calc(0px - var(--cn-send-overhang)) calc(0px - var(--cn-send-left));
  flex: 0 0 auto; align-self: flex-end;
  /* Centre the arrow, and the press, on the disc rather than the lopsided target. */
  padding: 0 var(--cn-send-right) 0 var(--cn-send-left);
  transform-origin: calc(var(--cn-send-left) + var(--cn-composer-slot) / 2) 50%;
  display: grid; place-items: center; border: 0; border-radius: 50%;
  background: transparent; color: var(--accent-fg, #fff); cursor: pointer;
  transition: transform .08s ease;
}
.cn-composer-send::before {
  content: ''; position: absolute; border-radius: 50%; pointer-events: none;
  inset: calc(var(--cn-send-overhang) + 2px) calc(var(--cn-send-right) + 2px) calc(var(--cn-send-overhang) + 2px) calc(var(--cn-send-left) + 2px);
  background: var(--accent-fill, var(--accent)); transition: background-color .16s ease;
}
.cn-composer-send svg { position: relative; width: calc(var(--cn-composer-icon) + 2px); height: calc(var(--cn-composer-icon) + 2px); }
.cn-composer-send svg path { stroke: currentColor; stroke-width: .24; stroke-linejoin: round; }
.cn-composer-send:hover:not(:disabled)::before { background: var(--accent-fill-hover, var(--accent-hover, var(--accent))); }
.cn-composer-send:active:not(:disabled) { transform: scale(.94); }
.cn-composer-send:disabled { cursor: not-allowed; }
.cn-composer-send:disabled::before { background: var(--border); }
/* Sits where chat has its Brain: same size, material and rim. */
.cn-composer-attach {
  position: relative; width: var(--cn-composer-height); height: var(--cn-composer-height);
  flex: 0 0 auto; align-self: flex-end; padding: 0;
  display: grid; place-items: center; border: 1px solid transparent; border-radius: 50%;
  background: var(--cn-composer-panel); color: var(--cn-composer-ink);
  backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px);
  box-shadow: var(--cn-composer-edge);
  pointer-events: auto; cursor: pointer; transition: background-color .15s;
}
.cn-composer-attach svg { width: calc(var(--cn-composer-icon) + 2px); height: calc(var(--cn-composer-icon) + 2px); }
/* Like chat's Brain, keep a 48px target around its smaller visible disc. */
.cn-composer-attach::after {
  content: ""; position: absolute; top: 50%; left: 50%;
  width: 48px; height: 48px; transform: translate(-50%, -50%);
}
@media (hover: hover) {
  .cn-composer-attach:hover:not(:disabled) { background-color: color-mix(in srgb, var(--surface-2), var(--text) 4%); }
}
.cn-composer-attach:disabled { opacity: .45; cursor: default; }
.cn-composer-attach:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* The ring follows the drawn disc, not the wider invisible target. */
.cn-composer-send:focus-visible { outline: none; }
.cn-composer-send:focus-visible::before { outline: 2px solid var(--accent); outline-offset: 2px; }
/* Send's widened target may reach left over its neighbours; they stay on top,
   so a click at the end of a draft or on GIF never sends. */
.cn-composer-input-line > textarea { position: relative; z-index: 1; }

/* Replies share the same composer; only the overlay's placement differs. */
.cn-inline-thread .cn-reply-footer { --cn-foot-safe: 0px; bottom: 0; padding: 14px 12px 10px 16px; }
.cn-inline-thread .cn-reply-footer::before { top: -40px; }

/* Mobile navigation sits inline with the brand and account, not in a dock. */
@media (max-width: 719px) {
  .cn-header .cn-nav-mobile {
    order: 0; display: flex; flex: 0 0 auto; width: auto; margin: 0 0 0 auto; padding: 0;
    gap: 0; border: 0; background: none; backdrop-filter: none;
  }
  .cn-header .cn-nav-item {
    flex: 0 0 44px; width: 44px; min-height: 44px; padding: 0;
    flex-direction: row; gap: 0;
  }
  .cn-header .cn-nav-item svg { width: 22px; height: 22px; }
  .cn-header .cn-nav-item.is-active { color: var(--text); }
  .cn-header .cn-nav-item.is-active svg path { stroke: currentColor; stroke-width: .6; stroke-linejoin: round; }
  .cn-header .cn-tab-label { display: none; }
  .cn-header { padding-inline: 16px; column-gap: 4px; }
  .cn-header-note { padding: 0 16px 4px; }
  .cn-header .m-app-header__actions { flex-basis: auto; gap: 0; margin-right: -7px; }
  .cn-header .m-app-header__lead { gap: 10px; }
  .cn-header-chip { min-width: 44px; max-width: 44px; width: 44px; min-height: 44px; padding: 0; justify-content: center; border: 0; background: transparent; }
  .cn-header-chip > span:not(.cn-avatar):not(.cn-header-chip-avatar-skeleton) { display: none; }
  .cn-header .cn-badge { top: 1px; right: 0; }
  .cn-header .cn-nav-dot { top: 3px; right: 3px; }
}
@media (max-width: 719px) {
  .cn-scroll, .cn-thread-back-row, .cn-thread-msgs { padding-inline: 16px; }
  .cn-thread-bar { --cn-inset: 16px; }
  .cn-fab-wrap { right: 16px; }
}

/* Standard GIFs (KLIPY). Images load straight from KLIPY on this device. */
.cn-gif-button {
  position: relative; z-index: 1; flex: 0 0 auto; align-self: flex-end; min-width: 44px; height: var(--cn-composer-slot, 36px); margin: 0 2px 0 0; padding: 0 8px;
  display: grid; place-items: center; border: 0; border-radius: 999px; background: transparent;
  color: var(--muted); font: 750 12px/1 var(--font); letter-spacing: .04em; cursor: pointer;
}
/* Full 44px width; an invisible strip gives it 44px of height too. */
.cn-gif-button::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 44px; transform: translateY(-50%); }
.cn-gif-button:hover { color: var(--text); background: var(--surface-2, var(--surface)); }
.cn-gif-button:disabled { opacity: .42; cursor: default; background: transparent; }
.cn-gif-button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cn-gif-scrim { position: fixed; z-index: 200; }
.cn-gif-sheet { display: flex; flex-direction: column; gap: 10px; max-width: 560px; height: min(80vh, 640px); }
.cn-gif-head { display: flex; align-items: center; gap: 8px; }
.cn-gif-search { flex: 1; }
.cn-gif-heading { margin: 0; color: var(--muted); font-size: 12px; font-weight: 500; }
.cn-gif-grid {
  flex: 1; min-height: 0; overflow-y: auto; display: grid; gap: 6px; align-content: start;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); grid-auto-rows: 112px;
}
.cn-gif-tile {
  position: relative; overflow: hidden; padding: 0; border: 0; border-radius: var(--m-radius-control, 8px); cursor: pointer;
  background: color-mix(in srgb, var(--text) 7%, var(--surface));
}
.cn-gif-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cn-gif-tile:hover img { filter: brightness(1.06); }
.cn-gif-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: -3px; }
.cn-gif-tile.is-unavailable { cursor: default; }
.cn-gif-tile.is-loading { cursor: default; animation: cn-gif-pulse 1.2s ease-in-out infinite; }
@keyframes cn-gif-pulse { 50% { opacity: .55; } }
.cn-gif-note { flex: 1; margin: 24px 8px; text-align: center; color: var(--muted); font-size: 14px; line-height: 1.5; }
.cn-gif-note p { margin: 0 0 12px; }
.cn-gif-more { align-self: center; }
.cn-gif-powered { margin: 0; text-align: center; color: var(--muted); font-size: 12px; font-weight: 500; }
.cn-gif-frame { position: relative; display: block; width: fit-content; max-width: min(100%, 280px); margin-top: 4px; }
.cn-gif { display: block; max-width: 100%; max-height: 280px; min-width: 96px; min-height: 64px; border-radius: 14px; background: color-mix(in srgb, var(--text) 7%, transparent); }
.cn-gif-still { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; visibility: hidden; }
.cn-gif-frame.is-still .cn-gif { opacity: 0; }
.cn-gif-frame.is-still .cn-gif-still { visibility: visible; }
.cn-gif-play { position: absolute; inset: 0; padding: 0; border: 0; border-radius: 14px; background: transparent; cursor: pointer; }
.cn-gif-play:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cn-post-body .cn-gif-frame { max-width: min(100%, 360px); margin-top: 10px; }
.cn-post-body .cn-gif { max-height: 360px; }
.cn-gif-credit {
  position: absolute; bottom: 6px; left: 6px; padding: 2px 5px; border-radius: 5px;
  background: rgba(0, 0, 0, .55); color: #fff; font: 700 10px/1.2 var(--font); letter-spacing: .04em; pointer-events: none;
}
.cn-gif-fallback { overflow-wrap: anywhere; }
@media (prefers-reduced-motion: reduce) {
  .cn-gif-tile.is-loading { animation: none; }
}

/* ── Group pictures ─────────────────────────────────────────────────────── */
.cn-avatar.is-group.has-picture { background: var(--surface-2); }
.cn-avatar.is-group > img { width: 100%; height: 100%; display: block; object-fit: cover; }

/* ── Group settings: the group's name, News-style section tabs, one section ─ */
.cn-gs-scrim { align-items: center; padding: 24px; }
.cn-gs {
  position: relative; display: flex; flex-direction: column; width: 100%; max-width: 720px; height: min(640px, calc(100% - 8px));
  border: 1px solid var(--m-dialog-line, var(--border)); border-radius: var(--m-radius-dialog, 16px); overflow: hidden; outline: none;
  background: var(--m-dialog-fill, var(--surface)); box-shadow: var(--m-dialog-shadow, 0 30px 80px -24px rgba(0, 0, 0, .6)); animation: cn-gs-in .2s cubic-bezier(.2,.8,.2,1) both;
}
@keyframes cn-gs-in { from { opacity: 0; transform: scale(.98); } to { opacity: 1; transform: none; } }
.cn-gs-head { flex: 0 0 auto; display: flex; align-items: center; gap: 10px; min-width: 0; padding: 16px 64px 4px 16px; }
.cn-avatar.cn-gs-nav-picture { width: 32px; height: 32px; border-radius: 10px; font-size: 11px; }
.cn-gs-nav-name {
  min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  font-size: 18px; line-height: 24px; font-weight: 600; color: var(--text);
}
/* News tabs: plain text on one hairline, a 2px underline inset to the label. */
.cn-gs-nav {
  flex: 0 0 auto; display: flex; gap: 4px; padding: 0 4px; overflow-x: auto; scrollbar-width: none;
  border-bottom: 1px solid var(--border-light, var(--border));
}
.cn-gs-nav::-webkit-scrollbar { display: none; }
.cn-gs-nav-item {
  position: relative; flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px;
  border: 0; background: transparent; color: var(--muted);
  font: 500 14px/1 var(--font); white-space: nowrap; cursor: pointer;
  transition: color .15s; touch-action: manipulation; user-select: none;
}
.cn-gs-nav-item::after {
  content: ''; position: absolute; left: 12px; right: 12px; bottom: 0; z-index: 1; height: 2px; border-radius: 2px 2px 0 0;
}
.cn-gs-nav-item.is-active { color: var(--text); font-weight: 600; }
.cn-gs-nav-item.is-active::after { background: currentColor; }
.cn-gs-nav-item:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; border-radius: 8px; }
.cn-gs-nav-item.is-danger { color: var(--danger-text, var(--danger)); }
@media (hover: hover) { .cn-gs-nav-item:not(.is-danger):hover { color: var(--text); } }
.cn-gs-nav-count { color: inherit; font-variant-numeric: tabular-nums; }
.cn-gs-content { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; padding: 20px 16px; }
.cn-gs-close { position: absolute; top: 10px; right: 12px; z-index: 2; }

.cn-gs-form { display: flex; flex-direction: column; flex: 1; }
.cn-gs-overview { display: flex; gap: 24px; align-items: flex-start; }
.cn-gs-overview.is-readonly { align-items: center; gap: 18px; }
.cn-gs-picture-col { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 0 0 auto; width: 132px; }
.cn-gs-picture { position: relative; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer; }
.cn-avatar.cn-gs-picture-avatar { width: 100px; height: 100px; border-radius: 50%; font-size: 30px; }
.cn-gs-picture-hover {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  border-radius: 50%; background: rgba(0,0,0,.55); color: #fff; font-size: 11px; font-weight: 600;
  text-align: center; line-height: 1.15; opacity: 0; transition: opacity .15s;
}
.cn-gs-picture-hover svg { width: 18px; height: 18px; }
.cn-gs-picture:hover .cn-gs-picture-hover, .cn-gs-picture:focus-visible .cn-gs-picture-hover { opacity: 1; }
.cn-gs-picture:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.cn-gs-picture:disabled { cursor: progress; }
.cn-gs-picture-badge {
  position: absolute; right: 0; top: 0; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%;
  background: var(--cn-strong); color: var(--cn-strong-fg); border: 3px solid var(--m-dialog-fill, var(--surface));
}
.cn-gs-picture-badge svg { width: 13px; height: 13px; }
.cn-gs-picture-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center; }
.cn-gs-fields { flex: 1; min-width: 0; }
.cn-gs-label { display: block; margin-bottom: 6px; font-size: 13px; line-height: 20px; font-weight: 500; color: var(--text); }
.cn-gs-help { margin: 8px 0 0; font-size: 12px; line-height: 16px; color: var(--muted); text-align: inherit; }
.cn-gs-picture-col .cn-gs-help { margin: 0; text-align: center; }
.cn-gs-role-note { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border-light, var(--border)); }
.cn-gs-readonly-name { margin: 0 0 4px; font-size: 18px; font-weight: 600; }
.cn-gs-form .cn-directory-error { margin-top: 16px; }
.cn-gs-unsaved {
  position: sticky; bottom: 0; margin-top: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 8px 8px 8px 14px; border-radius: var(--m-radius-card, 12px); background: var(--surface-2, var(--surface));
  border: 1px solid var(--border); box-shadow: var(--m-menu-shadow, 0 14px 38px rgba(0, 0, 0, .38));
  animation: cn-gs-bar .18s ease-out both;
}
.cn-gs-unsaved > span { flex: 1; min-width: 160px; font-size: 13px; line-height: 20px; font-weight: 500; }
@keyframes cn-gs-bar { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.cn-gs-danger-card { padding: 16px; border: 1px solid var(--border-light, var(--border)); border-radius: var(--m-radius-card, 12px); }
.cn-gs-danger-card > p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: var(--muted); }
.cn-gs-danger-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; flex-wrap: wrap; }

/* Members section */
.cn-gm { display: flex; flex-direction: column; }
.cn-gm-toolbar { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; flex-wrap: wrap; }
.cn-gm-search { flex: 1 1 200px; width: auto; }
.cn-gm-count { margin: 0 0 4px; font-size: 13px; line-height: 20px; font-weight: 500; color: var(--muted); }
.cn-gm-row {
  display: flex; align-items: center; gap: 10px; width: calc(100% + 16px); min-height: 48px; margin: 0 -8px; padding: 6px 8px;
  border: 0; border-radius: var(--m-radius-control, 8px); background: transparent; color: var(--text);
  font: 500 14px/1.25 var(--font); text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none; user-select: none; -webkit-user-select: none;
}
.cn-gm-row:hover, .cn-gm-list li.is-active .cn-gm-row { background: color-mix(in srgb, var(--text) 7%, transparent); }
.cn-gm-row:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.cn-gm-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1px; }
.cn-gm-list li { position: relative; border-bottom: 1px solid var(--border-light, var(--border)); }
.cn-gm-list li:last-child { border-bottom: 0; }
.cn-gm-name { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cn-gm-you { display: block; color: var(--muted); font-weight: 500; font-size: 12px; }
.cn-gm-note { margin: 14px 0 0; font-size: 13px; line-height: 1.45; color: var(--muted); }

.cn-gm-menu {
  position: fixed; z-index: 300; min-width: 196px; max-width: 260px; padding: 4px;
  border: 1px solid var(--m-menu-line, var(--border)); border-radius: var(--m-radius-menu, 12px); background: var(--m-menu-fill, var(--surface));
  box-shadow: var(--m-menu-shadow, 0 14px 38px rgba(0, 0, 0, .38)); animation: cn-gm-menu-in .12s ease-out both;
}
@keyframes cn-gm-menu-in { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: none; } }
.cn-gm-menu button {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 36px; padding: 8px 10px;
  border: 0; border-radius: 8px; background: transparent; color: var(--text);
  font: 400 14px/1.2 var(--font); text-align: left; cursor: pointer;
}
.cn-gm-menu button svg { width: 17px; height: 17px; flex: 0 0 auto; color: var(--muted); }
.cn-gm-menu button:hover, .cn-gm-menu button:focus-visible { background: var(--cn-wash); color: var(--text); }
/* The pointer gets the quiet wash; keyboard focus also gets a clear inset ring. */
.cn-gm-menu button:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
.cn-gm-menu button:hover svg, .cn-gm-menu button:focus-visible svg { color: inherit; }
.cn-gm-menu button.is-danger { color: var(--danger-text, var(--danger)); }
.cn-gm-menu button.is-danger svg { color: inherit; }
.cn-gm-menu button.is-danger:hover, .cn-gm-menu button.is-danger:focus-visible { background: color-mix(in srgb, var(--danger) 10%, transparent); color: var(--danger-text, var(--danger)); }
.cn-gm-menu-divider { height: 1px; margin: 5px 6px; background: var(--border); }
@media (hover: none) { .cn-gm-menu button { min-height: 44px; } }

/* Narrow windows: the settings fill the screen. */
@media (max-width: 639px) {
  .cn-gs-scrim { padding: 0; align-items: stretch; }
  .cn-gs { max-width: none; height: 100%; border: 0; border-radius: 0; background: var(--bg); }
  .cn-gs-overview { flex-direction: column; align-items: stretch; gap: 20px; }
  .cn-gs-picture-col { width: auto; }
  .cn-gs-unsaved { bottom: max(8px, env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion: reduce) {
  .cn-gs, .cn-gm-menu, .cn-gs-unsaved { animation: none; }
}
`
