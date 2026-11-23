<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep page modules directly in TanStack routes and reusable UI in components; no src/pages directory, so every page is discoverable.
- Orders are persisted atomically through validated server functions; browser cart/history only keep device access to guest receipts.
- Keep customer details in staff-only pizza_orders and expose only non-contact order_progress through Realtime; guest receipts require a hashed random capability token.
- Staff permissions are stored in user_roles and enforced in server functions/RPCs; profile fields never grant access.
- The shared is_staff database helper requires a confirmed email as well as an approved role, so direct menu/image/order requests cannot bypass verification.
- Share pricing and stage rules through order-rules.js and receipt lines through receipt.js so checkout, server, staff and printed totals agree.
- menu_items is the authoritative editable catalog; server checkout uses current prices/availability, and the public menu_revision counter invalidates customer reads even when soft-deleted rows become unreadable.
- Menu images use a private bucket with row-scoped public signed reads and employee-only writes; soft deletion retains order snapshots and emits updates.
- Mount the CSS-only opening screen once in the root shell after hydration; internal navigation must not restart it, and reduced-motion users bypass it.
- Keep licensed drink-photo pointers and attribution together in the drink-photo catalog; employee-uploaded images override defaults so edits remain authoritative.
- Match default drink photos by product and selected size; unmatched sizes show a fallback rather than another package.
