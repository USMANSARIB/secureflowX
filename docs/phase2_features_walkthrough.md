# Phase 2: Security Layers - Features & Walkthrough

## 🌟 Features Implemented

### 1. Secret Management (`@secureflowx/secrets`)
- **Vault Integration**: Wrapper around HashiCorp Vault using `node-vault`.
- **Functionality**:
  - `storeSecret(path, key, value)`: Securely write secrets to Vault.
  - `getSecret(path, key)`: Retrieve secrets for workflow injection.
- **Benefit**: Secrets are never stored in the database or code, only references.

### 2. Encryption Layer (`@secureflowx/crypto`)
- **Algorithm**: AES-256-GCM (Authenticated Encryption).
- **Functionality**:
  - `encrypt(text, masterKey)`: Produces `iv`, `encrypted` data, and `authTag`.
  - `decrypt(object, masterKey)`: Verifies tag and decrypts data.
- **Benefit**: Ensures sensitive data (like tokens or PII) is encrypted at rest in the database.

---

## 🚀 Walkthrough

### Prerequisites
- Completion of Phase 1 setup.

### Step 1: Install New Packages
Ensure the new security packages are linked.
```bash
npm install
```

### Step 2: Verification
Run the isolated verification script for security functions.
```bash
node verify_phase2.js
```
*Note: This script mocks the Vault connection if a real instance isn't configured, but fully tests the Encryption logic.*

### Expected Output
```text
Verifying Phase 2: Security Layers
Original Text: SuperSecretValue
Encrypted Object: {"iv":"...","encrypted":"...","authTag":"..."}
Decrypted Text: SuperSecretValue
Encryption/Decryption Verification: SUCCESS
Phase 2 Verification Complete
```
