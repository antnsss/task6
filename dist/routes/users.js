import { Router } from "express";
import prisma from "../prisma/client.js";
const router = Router();
// GET user bookings
router.get("/:id/bookings", async (req, res) => {
    const { id } = req.params;
    const bookings = await prisma.booking.findMany({
        where: { user_id: Number(id), start_time: { gt: new Date() } },
        include: { room: true },
    });
    res.json(bookings);
});
export default router;
