# MNF - Manobotar Need Foundation Security Specification

## 1. Data Invariants
1. **Private Profile Isolation (`/users/{userId}`)**: Only the owning verified user (`request.auth.uid == userId`) or the verified foundation admin (`mohammadrasel2057@gmail.com`) may read or write a profile document.
2. **Donor Directory Integrity (`/donors/{donorId}`)**: A donor document's ID must match the creator's `uid` (`donorId == request.auth.uid`) and `ownerId == request.auth.uid`. Public listing strictly requires `resource.data.listed == true`.
3. **Blood Request Ownership (`/bloodRequests/{requestId}`)**: Requesters can create and read their own requests; only the creator or verified admin can read/delete. Only the verified admin can change `status` (`open` -> `fulfilled`/`closed`). Once `closed` or `fulfilled`, non-admin updates are blocked.
4. **Contact Message Privacy (`/contactMessages/{messageId}`)**: Senders can create messages bound to their `uid`; only the sender or verified admin can read them. Messages are immutable once sent.
5. **Timestamp & Key Integrity**: Every create enforces `hasAll` + `hasOnly` and `createdAt == request.time`. Every update validates the full entity schema, enforces immutable `ownerId`/`createdAt`, updates `updatedAt == request.time`, and restricts mutated keys with `affectedKeys().hasOnly(...)`.

## 2. The Dirty Dozen Malicious Payloads
1. **Profile Identity Spoof**: Creating `/users/victimUid` with `uid: "victimUid"` while signed in as `attackerUid`. -> `PERMISSION_DENIED`
2. **Profile Shadow Field**: Creating `/users/{self}` with extra key `isAdmin: true`. -> `PERMISSION_DENIED`
3. **Donor Spoofed Owner**: Creating `/donors/{self}` with `ownerId: "otherUid"`. -> `PERMISSION_DENIED`
4. **Donor Invalid Blood Group**: Creating `/donors/{self}` with `bloodGroup: "Z+"`. -> `PERMISSION_DENIED`
5. **Donor Underage Value**: Creating `/donors/{self}` with `age: 12`. -> `PERMISSION_DENIED`
6. **Donor Oversized Address (1MB)**: Creating `/donors/{self}` with `currentAddress` exceeding 250 chars. -> `PERMISSION_DENIED`
7. **Unverified Admin Email Spoof**: Request with `token.email == "mohammadrasel2057@gmail.com"` and `token.email_verified == false`. -> `PERMISSION_DENIED`
8. **Donor Unlisted Scrape**: Listing `/donors` without `where('listed', '==', true)`. -> `PERMISSION_DENIED`
9. **Blood Request Forged Status**: Creating `/bloodRequests/{id}` with `status: "fulfilled"`. -> `PERMISSION_DENIED`
10. **Blood Request Invalid Bags**: Creating `/bloodRequests/{id}` with `bagsNeeded: 500`. -> `PERMISSION_DENIED`
11. **Blood Request Timestamp Forgery**: Creating `/bloodRequests/{id}` with client `createdAt` not matching `request.time`. -> `PERMISSION_DENIED`
12. **Contact Message Shadow Update**: Attempting to `update` a `/contactMessages/{id}` document. -> `PERMISSION_DENIED`
