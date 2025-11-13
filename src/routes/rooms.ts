import { Router } from 'express';
import prisma from '../prisma/client.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/', adminOnly, async (req, res) => {
  const { name, capacity } = req.body;
  const room = await prisma.room.create({ data: { name, capacity } });
  res.json(room);
});

router.get('/', async (req, res) => {
  const rooms = await prisma.room.findMany();
  res.json(rooms);
});

router.get('/available', async (req, res) => {
  const { start_time, end_time } = req.query;
  if (!start_time || !end_time) return res.status(400).json({ error: 'помилка' });

  const bookings = await prisma.booking.findMany({
    where: {
      OR: [
        {
          start_time: { lt: new Date(end_time as string) },
          end_time: { gt: new Date(start_time as string) },
        },
      ],
    },
    select: { room_id: true },
  });

  const bookedRoomIds = bookings.map(b => b.room_id);

  const availableRooms = await prisma.room.findMany({
    where: { id: { notIn: bookedRoomIds } },
  });

  res.json(availableRooms);
});

export default router;
