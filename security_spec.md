# Security Specification — Caderno Semanal

## 1. Data Invariants
1. **Owner Isolation**: A `UserProfile` at `/users/{userId}` and any `WeeklyItem` at `/users/{userId}/items/{itemId}` may only be read, queried, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Parent Existence (Master Gate)**: A `WeeklyItem` cannot exist without its parent `/users/{userId}` document existing (or being created atomically in the same batch).
3. **Immutable Identity & Timestamps**: `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Field & Bounds Integrity**: Titles are 1–160 characters, hex colors strictly match `^#[0-9A-Fa-f]{6}$`, `resetDayOfWeek` is an integer `0..6`, `kind` is `'task' | 'goal'`, `scope` is `'this_week' | 'next_week'`, and `targetCount` is `1..1000`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Cross-User Profile Read**: User B calls `get(/users/userA)` -> Denied (`userId != request.auth.uid`).
2. **Identity Spoofing on Create**: User A writes `/users/userA/items/item1` with `ownerId: "userB"` -> Denied (`data.ownerId != request.auth.uid`).
3. **Ghost / Shadow Field Injection on Create**: User A creates `WeeklyItem` with extra field `isAdmin: true` -> Denied (`keys().hasOnly(...)`).
4. **Shadow Field Injection on Update**: User A updates `WeeklyItem` adding `bonus: 999` -> Denied (`affectedKeys().hasOnly(...)`).
5. **Unverified Email Bypass**: User with `email_verified: false` attempts write -> Denied (`email_verified == true` check).
6. **ID Poisoning**: User A writes `/users/userA/items/bad$id..with.1500.chars` -> Denied (`isValidId(itemId)`).
7. **Timestamp Forgery**: User A creates item with `createdAt: "2020-01-01"` instead of `serverTimestamp()` -> Denied (`createdAt == request.time`).
8. **Immutable Field Mutation**: User A updates item trying to change `ownerId` or `createdAt` -> Denied (`affectedKeys().hasOnly(...)` + immutability check).
9. **Resource Exhaustion (1MB Title)**: User A creates item with 50,000-char `title` -> Denied (`title.size() <= 160`).
10. **Invalid Enum Value**: User A sets `scope: "archive_forever"` -> Denied (`scope in ['this_week', 'next_week']`).
11. **Malformed Color CSS Injection**: User A writes `theme.backgroundColor: "red; background: url(...)"` -> Denied (`matches('^#[0-9A-Fa-f]{6}$')`).
12. **Blanket List Scraping**: User B queries `/users/userA/items` -> Denied (`isVerifiedOwner(userId)` + `resource.data.ownerId == request.auth.uid`).
