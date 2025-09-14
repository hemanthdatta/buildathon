import { Request, Response, Router } from 'express';
import aiRoutes from './ai.routes.js';
import dataRoutes from './data.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

router.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: "v1 working",
    timestamp: new Date().toLocaleString(),
  });
  return;
})

// AI Assistant routes
router.use("/ai", aiRoutes);

// Data management routes
router.use("/data", dataRoutes);

// Analytics routes
router.use("/", analyticsRoutes);

router.use((req: Request, res: Response) => {
  res.status(404).json({ error: "v1: Route not found" });
});

export default router;
