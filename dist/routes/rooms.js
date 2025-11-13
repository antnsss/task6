import { Router } from "express";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const router = Router();
// GET all rooms
router.get("/", async (req, res) => {
    const rooms = await prisma.room.findMany();
    res.json(rooms);
});
// POST create room (admin only)
router.post("/", async (req, res) => {
    const { name, capacity } = req.body;
    const room = await prisma.room.create({
        data: { name, capacity },
    });
    res.json(room);
});
export default router;
