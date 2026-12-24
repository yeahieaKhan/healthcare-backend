import { Request, Response } from "express";
import { envVars } from "../../config/env";
import { stripe } from "../../config/stripe.config";
import { PaymentService } from "./payment.service";

const handlerStripeWebhookEvent = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"] as string;
  const webhookSecret = envVars.STRIPE.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    console.error("Missing Stripe signature or webhook secret");
    return res.status(404).json({
      success: false,
      message: "Missing Stripe signature or webhook secret",
    });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error: any) {
    console.error("Error Processing Stripe webHook : ", error);
    return res.status(404).json({
      success: false,
      message: "Error Processing Stripe webhook",
    });
  }

  try {
    const result = await PaymentService.handlerStripeWebhookEvent(event);
    return res.status(404).json({
      success: false,
      message: " Stripe webhook  signature or webhook secret",
      data: result,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: "Error Processing Stripe webhook",
    });
  }
};

export const PaymentController = {
  handlerStripeWebhookEvent,
};
