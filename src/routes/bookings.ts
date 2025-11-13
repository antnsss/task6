import { Router } from 'express';
import prisma from '../prisma/client.js';
import { authMiddleware, adminOnly, AuthRequest } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.post('/', async (req: AuthRequest, res) => {
  const { room_id, start_time, end_time } = req.body;
  const user_id = req.user!.id;

  const conflict = await prisma.booking.findFirst({
    where: {
      room_id,
      start_time: { lt: new Date(end_time) },
      end_time: { gt: new Date(start_time) },
    },
  });
  if (conflict) return res.status(400).json({ error: 'кімната заброньована' });

  const booking = await prisma.booking.create({
    data: { room_id, user_id, start_time: new Date(start_time), end_time: new Date(end_time) },
  });
  res.json(booking);
});


router.delete('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const booking = await prisma.booking.findUnique({ where: { id: Number(id) } });
  if (!booking) return res.status(404).json({ error: 'бронювання не знайдено' });

  if (req.user!.role !== 'admin' && booking.user_id !== req.user!.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  await prisma.booking.delete({ where: { id: Number(id) } });
  res.json({ message: 'Deleted' });
});

router.get('/', adminOnly, async (req, res) => {
  const bookings = await prisma.booking.findMany({ include: { room: true, user: true } });
  res.json(bookings);
});

export default router;
