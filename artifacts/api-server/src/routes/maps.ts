import { Router } from "express";

const router = Router();

router.get("/maps/key-status", (_req, res) => {
  const configured = !!(process.env.GOOGLE_MAPS_API_KEY);
  res.json({ configured });
});

export default router;
