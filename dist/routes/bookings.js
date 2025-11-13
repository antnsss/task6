import { Router } from "express";
import prisma from "../prisma/client.js";
const router = Router();
// POST create booking
router.post("/", async (req, res) => {
    const { room_id, user_id, start_time, end_time } = req.body;
    // check conflicts
    const conflict = await prisma.booking.findFirst({
        where: {
            room_id,
            start_time: { lt: new Date(end_time) },
            end_time: { gt: new Date(start_time) },
        },
    });
    if (conflict)
        return res.status(400).json({ error: "Room already booked" });
    const booking = await prisma.booking.create({
        data: { room_id, user_id, start_time: new Date(start_time), end_time: new Date(end_time) },
    });
    res.json(booking);
});
// DELETE booking
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    const booking = await prisma.booking.findUnique({ where: { id: Number(id) } });
    if (!booking)
        return res.status(404).json({ error: "Booking not found" });
    // TODO: check if user is admin or owner
    await prisma.booking.delete({ where: { id: Number(id) } });
    res.json({ message: "Deleted" });
});
// GET all bookings (admin only)
router.get("/", async (req, res) => {
    const bookings = await prisma.booking.findMany({
        include: { room: true, user: true },
    });
    res.json(bookings);
});
export default router;
