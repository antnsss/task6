import 'dotenv/config'; // Обов'язково на самому початку
import express from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

app.get('/rooms', async (req, res) => {
  const rooms = await prisma.room.findMany();
  res.json(rooms);
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
