// MongoDB connection and API server startup.
import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;

// API listener startup after a successful database connection.
connectDB()
  .then(() => {
    app.listen(port, () => console.log(`DevTrack API running on port ${port}`));
  })
  .catch((error) => {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  });
