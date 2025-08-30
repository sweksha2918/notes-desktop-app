import { pub } from "./redis.js";

export async function publishEvent(type, payload) {
  try {
    await pub.publish("notes_channel", JSON.stringify({ type, payload }));
    console.log(`📢 Published event: ${type}`);
  } catch (err) {
    console.error("❌ Failed to publish event", err);
  }
}
