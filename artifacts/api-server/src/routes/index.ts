import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import detectRouter from "./detect";
import diseasesRouter from "./diseases";
import historyRouter from "./history";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(detectRouter);
router.use(diseasesRouter);
router.use(historyRouter);

export default router;
