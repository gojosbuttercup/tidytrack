import 'dotenv/config';
import { app } from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT) || 5000;

await connectDatabase();
app.listen(port, () => console.log(`TidyTrack API listening on http://localhost:${port}`));
