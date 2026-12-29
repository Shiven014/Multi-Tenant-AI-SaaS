import { getRedis } from "../services/redisService.js";

export const chatRateLimiter = async (req , res , next) => {
    try {
        const redis = getRedis();
        const tenantId = req.user?.tenantId;
        const identifier = tenantId ? `tenantId: ${tenantId}` : `ip: ${req.ip}`;
        const key = `rateLimit:chat:${identifier}`;

        const windowSeconds = 15 * 60;
        const maxRequests = 20;

        const currentCount = await redis.incr(key); // Autometically increment the count for this tenant

        // if it's a first request , set the expiration window 
        if(currentCount === 1){
            await redis.expire(key , windowSeconds);
        }

        // Optional helpful headers for the frontend
        res.setHeader("X-RateLimit-Limit" , maxRequests);
        res.setHeader("X-RateLimit-Remaining" , Math.max(0 , maxRequests - currentCount));

        if (currentCount > maxRequests) {
            return res.status(429).json({
                message: "Rate limit exceeded for your organization. Please try again in 15 minutes.",
            });
        }
        next();
    } catch (error) {
        console.error("Rate limiter error:", error.message);
        next();
    }
}