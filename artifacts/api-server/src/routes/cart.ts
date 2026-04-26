import { Router, type IRouter } from "express";
import { QuoteCartBody } from "@workspace/api-zod";
import { quoteCart } from "../lib/cart";

const router: IRouter = Router();

router.post("/cart/quote", async (req, res) => {
  const parsed = QuoteCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Panier invalide" });
    return;
  }
  const { items, governorate, couponCode } = parsed.data;
  const result = await quoteCart(items, governorate ?? null, couponCode ?? null);
  res.json({
    lines: result.lines.map(({ numericProductId, ...rest }) => rest),
    subtotalTnd: result.subtotalTnd,
    shippingTnd: result.shippingTnd,
    discountTnd: result.discountTnd,
    vatTnd: result.vatTnd,
    totalTnd: result.totalTnd,
    currency: "TND" as const,
    freeShippingThresholdTnd: result.freeShippingThresholdTnd,
    appliedCouponCode: result.appliedCouponCode,
    warnings: result.warnings,
  });
});

export default router;
