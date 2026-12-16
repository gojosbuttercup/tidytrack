import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Task } from '../src/models/Task.js';

const demoTasks = [
  {
    title: 'Replace hallway lightbulb',
    description: 'Use a warm LED bulb from the hardware drawer.',
    category: 'Maintenance',
    priority: 'High',
    status: 'In Progress',
    dueDate: new Date(Date.now() + 86400000 * 2),
  },
  {
    title: 'Restock cleaning supplies',
    description: 'Dish soap, laundry detergent, and microfiber cloths.',
    category: 'Shopping',
    priority: 'Medium',
    status: 'Todo',
    dueDate: new Date(Date.now() + 86400000 * 5),
  },
  {
    title: 'Review electricity bill',
    description: 'Check the latest bill and schedule payment.',
    category: 'Finance',
    priority: 'Low',
    status: 'Completed',
    dueDate: new Date(Date.now() - 86400000),
    completedAt: new Date(),
  },
];

const connected = await connectDatabase();
if (!connected) {
  console.error('Seed aborted: MongoDB is not connected.');
  process.exitCode = 1;
} else {
  await Task.deleteMany({});
  await Task.insertMany(demoTasks);
  console.log(`Seeded ${demoTasks.length} demo tasks.`);
}

await mongoose.disconnect();
