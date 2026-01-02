# Phase 2: Security Layers - Testing Strategy

## 1. Unit Testing
**Focus**: Cryptographic correctness and Library wrappers.
- **Encryption (`packages/crypto`)**:
  - Test `encrypt(text, key)` returns defined structure `{ iv, encrypted, authTag }`.
  - Test `decrypt(obj, key)` returns original text.
  - Test `decrypt` with wrong key throws error (auth tag failure).
  - Test `decrypt` with tampered data throws error.
- **Secrets (`packages/secrets`)**:
  - Mock `node-vault` write/read.
  - Test `storeSecret` handles errors (e.g., Vault down).

## 2. Integration Testing
**Focus**: Working with external Security services.
- **App <-> Vault**:
  - (Requires Real Vault) Write a secret to `secret/data/test`.
  - Read it back and compare.
  - Verify permission denied if token is invalid.
- **End-to-End Secret Injection**:
  - (Future) Pass secret ID to Workflow -> Worker fetches from Vault -> Injects as Env Var -> Python script prints `os.environ['SECRET']`.

## 3. Blackbox Testing
**Focus**: Security from an attacker's perspective.
- **Ciphertext Analysis**: Ensure encrypted data in DB looks random (high entropy).
- **Key Leaks**: Ensure master keys are NEVER logged in console or Saved in DB.
- **Secret Access**: Try to access a secret for a workflow owned by another user (future AuthZ check).

## 4. Whitebox Testing
**Focus**: Code constraints and proper usage.
- **IV Reuse**: Verify every `encrypt` call generates a new random IV (even for same text).
- **Algorithm Check**: Ensure code explicitly uses `aes-256-gcm`.
- **Memory**: Ensure large secrets are garbage collected (hard in JS, but relevant concept).

## 5. Edge Cases
- **Empty Strings**: Encrypt/Decrypt empty string.
- **Special Characters**: Unicode/Emoji in secrets.
- **Key Rotation**: (Future) What happens if master key changes? (All old data unreadable).
- **Vault Downtime**: App behavior when Vault is unreachable (Fail fast vs Retry).

## 6. QA & Manual Verification
- **Verification Script**: Run `verify_phase2.js` to prove Crypto correctness.
- **Audit Logs**: (Future) Check that secret access generates an audit log entry.
