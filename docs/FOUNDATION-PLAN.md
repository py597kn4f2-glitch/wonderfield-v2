# Wonderfield — engineering foundation plan

**Source of truth:** `wonderfield-websitev12.zip` (uploaded 11 December 2026)  
**Working rule:** preserve the existing experience; make changes in small, testable increments. Do not replace functioning learning-world features without a demonstrated reason.

## 1. Verified starting point

- The application is a static HTML/CSS/JavaScript project with no build step.
- The 3D experience uses Three.js r170 loaded from a public CDN, with a local vendor fallback.
- The curriculum is held in `data/curriculum-master.json` and `js/curriculum-data.js`.
- `js/store.js` uses a Claude artifact database when available and otherwise falls back to browser `localStorage`.
- The current persistence model stores records under one user/household. It is not a multi-tenant production data model.
- Parent and teacher areas, household PINs, school links and visibility settings exist in the interface, but the README explicitly says permissions are enforced in application code only.
- The current codebase has no production authentication, server-side authorisation, backup/recovery system or independent household accounts.
- All JavaScript files passed `node --check` in the initial local baseline check. This is a syntax check only; it is not a browser, accessibility, security or functional test.

## 2. Product and data principles

1. A child is a person/profile, not an account owned by one household.
2. A household is a private space with its own adults, settings, routines, subscriptions and content.
3. A child may be linked to more than one household only through an explicit, authorised relationship.
4. Each adult has an individual login. No shared household PIN as the production identity model.
5. A guardian's authority and visibility must be scoped. A link to a child must not grant blanket access to another household's private information.
6. Learning records need explicit ownership and visibility rules. Household-private notes, journals and settings remain private unless deliberately shared under an appropriate permission.
7. School/institution access is a separate relationship with separately granted permissions; it must not inherit household access.
8. All sensitive actions need server-side authorisation and an auditable event trail.
9. Collect the minimum child data necessary. Design consent, retention, export and deletion before production launch.

## 3. Target architecture

Keep the existing vanilla JavaScript experience initially. Introduce a clear service boundary so storage and identity can be replaced without rewriting the 3D world.

- **Frontend:** existing HTML, CSS and JavaScript, progressively separated into feature modules.
- **Identity:** individual adult accounts, secure sessions, verified email and appropriate recovery controls. Child profiles do not need independent email accounts.
- **Database:** relational records for users, households, memberships, children, child-household links, permissions, learning evidence, journal entries, school links and audit events.
- **Authorisation:** deny-by-default server-side policies. Every read/write must be checked against the authenticated user and the specific household/child relationship.
- **File storage:** private object storage for journal images and documents, with short-lived access URLs and deletion propagation.
- **Backend API:** a small data-access layer used by the existing frontend; no direct client-side trust in role flags or PIN checks.
- **Operations:** migrations, automated tests, backups, error monitoring and documented incident/recovery procedures.

A managed Postgres/auth service such as Supabase is a candidate for the first implementation because it provides authentication, relational storage and row-level security. It is not yet configured or connected. The schema and policy design must be reviewed before selecting or enabling a production provider.

## 4. First data model (conceptual)

- `users`: adult account identity and account status.
- `households`: private household space and household-level settings.
- `household_memberships`: user, household, role, status and granted authority.
- `children`: minimal child profile, independent of any one household.
- `child_household_links`: child, household, relationship type, status, who authorised it, and effective dates.
- `child_permissions`: narrowly scoped permissions for care, learning, journal visibility, scheduling and other defined actions.
- `learning_events`: activity/objective evidence with provenance and timestamps.
- `journal_entries`: child-created or adult-created entries with explicit visibility scope.
- `school_organisations`, `school_memberships`, `school_child_links`: institutional relationships isolated from family membership.
- `consents`: purpose, scope, guardian, version, timestamp, withdrawal and evidence.
- `audit_events`: actor, action, target, timestamp and relevant metadata; append-only to ordinary application users.

The exact schema, legal basis, guardian verification model and exceptional/custody scenarios require product, safeguarding and privacy review before implementation.

## 5. Delivery sequence

### Phase 0 — baseline and preservation
- Keep an untouched copy of the uploaded ZIP.
- Establish a working repository and repeatable local run instructions.
- Record a baseline of key user journeys and browser errors.
- Add automated smoke tests around startup, navigation, child activity completion and persistence.

### Phase 1 — identity and household foundation
- Define and review the data model and threat model.
- Add individual adult authentication.
- Add household membership and invitations.
- Move persistence behind a replaceable `WF_STORE` service interface.
- Enforce database policies and test cross-household denial cases.

### Phase 2 — child relationships and permissions
- Add child profiles and authorised links across households.
- Add scoped guardian roles and permission changes.
- Preserve household-private settings and records.
- Add audit events, consent records, export and deletion workflows.

### Phase 3 — learning and institution accounts
- Migrate learning evidence and journals safely.
- Add institution accounts and separately permissioned school links.
- Add institutional administration and subscription entitlements.

### Phase 4 — production readiness
- Security review, safeguarding review, privacy/DPIA work and accessibility review.
- Backup/restore tests, monitoring, rate limits and incident processes.
- Curriculum review by qualified subject/early-years specialists.
- Controlled pilot before general release.

## 6. Non-negotiable release gates

- No production child data in localStorage as the system of record.
- No security decision based only on frontend JavaScript, hidden controls or PINs.
- No cross-household access without an explicit active relationship and permission.
- No school access by implication from a family link.
- Test that one household cannot read or modify another household's private data.
- Test consent withdrawal, account closure, child-link revocation, export and deletion.
- Complete safeguarding, privacy and security review before real families use production accounts.

## 7. Immediate next engineering task

Create a provider-neutral storage/authentication adapter and a first relational schema proposal. Do not yet migrate the existing data or replace the current storage implementation until the schema, permission boundaries and migration tests are agreed.
