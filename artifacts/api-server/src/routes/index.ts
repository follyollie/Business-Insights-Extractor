import { Router, type IRouter } from "express";
import healthRouter from "./health";
import placesRouter from "./places";
import briefRouter from "./brief";
import leadsRouter from "./leads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(placesRouter);
router.use(briefRouter);
router.use(leadsRouter);

export default router;
