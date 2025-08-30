import { config } from './config.js';
import app from './app.js';
import { connectDb } from './db.js';

(async () => {
  try {
    await connectDb();
    app.listen(config.port, () =>
      console.log(`🚀 API running at http://localhost:${config.port}`)
    );
  } catch (err) {
    console.error("❌ Server failed to start", err);
    process.exit(1);
  }
})();
