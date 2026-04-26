import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { SendContactMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contact", async (req, res) => {
  const parsed = SendContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Message invalide" });
    return;
  }
  const data = parsed.data;
  const [msg] = await db
    .insert(contactMessagesTable)
    .values({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone ?? null,
      subject: data.subject,
      message: data.message,
    })
    .returning();
  res.status(201).json({
    id: String(msg.id),
    receivedAt: msg.createdAt.toISOString(),
  });
});

export default router;
