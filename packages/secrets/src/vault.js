const vault = require('node-vault')({
    apiVersion: 'v1',
    endpoint: process.env.VAULT_ADDR || 'http://127.0.0.1:8200',
    token: process.env.VAULT_TOKEN || 'root'
});

// SECURITY FIX #10: Prevent Token Leakage in Process Listing/Env
if (process.env.VAULT_TOKEN) {
    delete process.env.VAULT_TOKEN;
}

async function storeSecret(path, key, value) {
    try {
        await vault.write(`secret/data/${path}`, {
            data: { [key]: value }
        });
        return true;
    } catch (error) {
        console.error('Vault store error:', error);
        throw error;
    }
}

async function getSecret(path, key) {
    try {
        const result = await vault.read(`secret/data/${path}`);
        return result.data.data[key];
    } catch (error) {
        console.error('Vault read error:', error);
        throw error;
    }
}

module.exports = { storeSecret, getSecret };
