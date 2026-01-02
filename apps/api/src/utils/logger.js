
const sanitizeLog = (str) => {
    if (typeof str !== 'string') return str;
    // Replace newlines and control chars to prevent log injection
    return str.replace(/[\n\r]/g, '_').replace(/[\x00-\x1F]/g, '');
};

const logger = {
    info: (msg, meta = {}) => console.log(`[INFO] ${sanitizeLog(msg)}`, meta),
    error: (msg, meta = {}) => console.error(`[ERROR] ${sanitizeLog(msg)}`, meta),
    sanitizeLog
};

module.exports = logger;
