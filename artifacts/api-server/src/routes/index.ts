import { Router, type IRouter } from "express";
import healthRouter from "./health";
import placesRouter from "./places";
import briefRouter from "./brief";
import leadsRouter from "./leads";
import mapsRouter from "./maps";

const router: IRouter = Router();

router.use(healthRouter);
router.use(mapsRouter);
router.use(placesRouter);
router.use(briefRouter);
router.use(leadsRouter);

export default router;
