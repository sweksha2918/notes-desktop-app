import Redis from "ioredis";
import { config } from "../config.js";

// Publisher (Node publishes events to Redis)
const pub = new Redis(config.redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

// Subscriber (useful if Node also needs to listen later)
const sub = new Redis(config.redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

// Logging
pub.on("connect", () => console.log("✅ Redis Publisher connected"));
sub.on("connect", () => console.log("✅ Redis Subscriber connected"));
pub.on("error", (e) => console.error("❌ Redis Pub error", e));
sub.on("error", (e) => console.error("❌ Redis Sub error", e));

// 👇 Export them as named exports
export { pub, sub };
