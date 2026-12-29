import { Redis } from "@upstash/redis";

let redisInstance = null;

// Lazy-initialize Redis so ES Module import hoisting doesn't read undefined .env vars
export const getRedis = () => {
    if(!redisInstance) {
        redisInstance = new Redis({
            url : process.env.UPSTASH_REDIS_REST_URL,
            token : process.env.UPSTASH_REDIS_REST_TOKEN
        })
    }
    return redisInstance;
}

// Built a normalized , tenant-isolated cache key
const buildCacheKey = (tenantId , question) => {
    const normalized = question.trim().toLowerCase().replace(/\s+/g , " ");
    return `chat: ${tenantId} : ${normalized}`;
}

// Get cached answer (returns null if not found)
export const getCachedAnswer = async (tenantId , question) => {
    const redis = getRedis();
    const key = buildCacheKey(tenantId , question);
    return redis.get(key);
}

// Store answer in cache with 1 hour TTL (3600seconds)
export const setCachedAnswer = async (tenantId , question , data , ttlSeconds = 3600) => {
    const redis = getRedis();
    const key = buildCacheKey(tenantId , question);
    await redis.set(key , data , { ex : ttlSeconds});
}

// Clear all cached answer for a specific tenant (called when a new PDF is uploaded by the trenant)

export const clearTenantCache = async (tenantId) => {
    const redis = getRedis();
    const pattern = `chat: ${tenantId}:*`
    const keys = await redis.keys(pattern);
    if(keys.length > 0){
        await redis.del(...keys);
    }
};