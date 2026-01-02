const { RateLimiterRedis } = require('rate-limiter-flexible');
const Redis = require('ioredis');

// Connect to Redis (host.docker.internal isn't needed here if running on host, just localhost)
// If running in docker, use redis service name.
const redisClient = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: 6379
});

const rateLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix: 'middleware',
    points: 10, // 10 requests
    duration: 1, // per 1 second by IP
});

const rateLimiterMiddleware = (req, res, next) => {
    rateLimiter.consume(req.ip)
        .then(() => {
            next();
        })
        .catch(() => {
            res.status(429).send('Too Many Requests');
        });
};

module.exports = rateLimiterMiddleware;
