# Navigation stability

- Internal routes and cross-page anchors use React Router, with hash scrolling after the home page mounts.
- Dashboard loading is keyed by authenticated user ID rather than the changing user object. Token refresh remains enabled and does not reset the dashboard.
- Auth initialization cannot overwrite a newer auth event; a changed account remounts the protected workspace.
- Ordinary data queries do not refetch simply because a tab gains focus or network reconnects. Explicit save invalidation, user-initiated retry, and regular stale-on-mount checks remain enabled.
- Dashboard and platform section choices are stored in the URL, so a manual reload returns to the same section. Unsaved text and file uploads are not persisted across manual browser reloads; passwords and personal data must not be stored in browser drafts indiscriminately.
- Public navigation only labels the account link Admin Dashboard after an authenticated administrator role check.
