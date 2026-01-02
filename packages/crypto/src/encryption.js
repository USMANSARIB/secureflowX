const crypto = require('crypto');

function encrypt(text, masterKey) {
    // Ensure masterKey is 32 bytes for aes-256
    // In prod, this should be enforced strictly. For now we pad or slice if needed, or assume correct input.
    const key = crypto.scryptSync(masterKey, 'salt', 32);

    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
        iv: iv.toString('hex'),
        encrypted,
        authTag: authTag.toString('hex')
    };
}

function decrypt(encryptedData, masterKey) {
    const key = crypto.scryptSync(masterKey, 'salt', 32);

    const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        key,
        Buffer.from(encryptedData.iv, 'hex')
    );

    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));

    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
}

module.exports = { encrypt, decrypt };
