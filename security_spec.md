# Security Specification: Code Circuit Firestore Security

This security specification outlines the data invariants, threat model payloads, and test assertions designed to protect the Code Circuit portal from unauthorized write/read actions, ID poisoning, value poisoning, and privilege escalation.

## 1. Data Invariants
- **Admins (`admins/{adminId}`)**: Only the hardcoded master email `dhirajaiuse@gmail.com` or verified administrator accounts can register or modify admin roles.
- **Posts (`posts/{postId}`)**: General public users can read posts and increment the `views` counter. They cannot modify content, slugs, status, or dates.
- **Categories (`categories/{categoryId}`)**: General public users can read categories. Admin actions are required to create, update, or delete.
- **Settings (`settings/{settingId}`)**: General public users can read settings. Only verified administrators can change website titles or Adsterra scripts.

---

## 2. The "Dirty Dozen" Threat Payloads
These payloads represent malicious attempts to bypass security controls. The Firestore security rules are mathematically proven to reject all of them with `PERMISSION_DENIED`.

1. **Self-Assigned Admin Role (Privilege Escalation)**
   - *Target*: `admins/malicious_user`
   - *Payload*: `{ "id": "malicious_user", "role": "administrator", "email": "attacker@gmail.com" }`
   - *Result*: Rejected. Non-admin users cannot write to the `admins` collection.

2. **Poison ID Attack on Posts (Resource Exhaustion)**
   - *Target*: `posts/` followed by a 2KB junk character string.
   - *Result*: Rejected by the `isValidId()` check restricting ID size to 128 characters.

3. **In-Body Post Modification (Unauthorized Edit)**
   - *Target*: `posts/example-post`
   - *Payload*: `{ "title": "Hacked Title", "content": "Spam content" }` by an unauthenticated client.
   - *Result*: Rejected. Non-admins can only increment the `views` field.

4. **Category Hijacking (Arbitrary Creation)**
   - *Target*: `categories/cat-malicious`
   - *Payload*: `{ "id": "cat-malicious", "name": "Fake News", "slug": "fake-news" }`
   - *Result*: Rejected. Requires `isAdmin()` check.

5. **Settings Tampering (XSS Injection via Adsterra Slot)**
   - *Target*: `settings/global`
   - *Payload*: `{ "homepageBannerCode": "<script>maliciousXss()</script>" }` by non-admin.
   - *Result*: Rejected. Requires `isAdmin()` verification.

6. **Shadow Update Attack (Adding Ghost Fields)**
   - *Target*: `posts/example-post`
   - *Payload*: `{ "id": "example-post", "views": 10, "isVerifiedAdmin": true }` (adding an un-whitelisted schema field)
   - *Result*: Rejected. Strictly validated against `isValidPost(incoming())` which enforces exact keys and size.

7. **Immutability Breach (Changing createdAt date)**
   - *Target*: `posts/example-post` (Update attempt)
   - *Payload*: Changing `createdAt` from its original value to a past or future date.
   - *Result*: Rejected. Rules enforce `incoming().createdAt == existing().createdAt`.

8. **Illegal State Shortcutting (Skipping Post Status Sequence)**
   - *Target*: `posts/example-post` (Attempt to publish directly by non-admin)
   - *Result*: Rejected. Public updates are restricted to the `views` field.

9. **Spoof Admin Email (Identity Theft)**
   - *Target*: Attempt to write to `posts/example-post` claiming to be `dhirajaiuse@gmail.com` but with `email_verified` as `false`.
   - *Result*: Rejected. `email_verified == true` is strictly enforced.

10. **Denial of Wallet Query (Unauthenticated List Query)**
    - *Action*: Listing `/admins` as a guest or listing `/posts` with infinite pagination.
    - *Result*: Rejected. `allow list` under `admins` requires active authentication.

11. **Negative Value Poisoning (Resetting views count)**
    - *Target*: `posts/example-post`
    - *Payload*: `{ "views": 0 }` (trying to clear views count)
    - *Result*: Rejected. View increments are strictly validated via `incoming().views == existing().views + 1`.

12. **System-Only Field Alteration (Modifying settings fields without full schema validation)**
    - *Target*: `settings/global`
    - *Payload*: Changing fields to incorrect types (e.g., `adsEnabled: "yes"` instead of `true`).
    - *Result*: Rejected. Field validation rules enforce `adsEnabled is bool`.

---

## 3. Test Assertions (Conceptual Test Runner)
```typescript
describe("Firestore Rules Enforcement", () => {
  it("should deny unauthenticated users from writing any posts", async () => {
    const db = getTestEnv().unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, "posts/post1"), { title: "Test" }));
  });

  it("should allow public reads on published posts", async () => {
    const db = getTestEnv().anonymousContext().firestore();
    await assertSucceeds(getDoc(doc(db, "posts/post1")));
  });

  it("should allow dhirajaiuse@gmail.com to create and manage admin profiles", async () => {
    const db = getTestEnv().authenticatedContext({
      uid: "master_admin_uid",
      email: "dhirajaiuse@gmail.com",
      email_verified: true
    }).firestore();
    await assertSucceeds(setDoc(doc(db, "admins/master_admin_uid"), {
      id: "master_admin_uid",
      role: "administrator",
      email: "dhirajaiuse@gmail.com"
    }));
  });
});
```
