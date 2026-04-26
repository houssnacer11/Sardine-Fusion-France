import { Router, type IRouter } from "express";
import healthRouter from "./health";
import homeRouter from "./home";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import cartRouter from "./cart";
import accountRouter from "./account";
import ordersRouter from "./orders";
import contactRouter from "./contact";

const router: IRouter = Router();

router.use(healthRouter);
router.use(homeRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(cartRouter);
router.use(accountRouter);
router.use(ordersRouter);
router.use(contactRouter);

export default router;
