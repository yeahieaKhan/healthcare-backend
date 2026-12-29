import { Request, Response } from "express";
import { envVars } from "../../config/env";
import { stripe } from "../../config/stripe.config";
import { PaymentService } from "./payment.service";

// const handlerStripeWebhookEvent = async (req: Request, res: Response) => {
//   console.log("Stripe event received successfully");

//   const signature = req.headers["stripe-signature"];
//   const webhookSecret = envVars.STRIPE.STRIPE_WEBHOOK_SECRET;

//   if (!signature || !webhookSecret) {
//     console.error("Missing Stripe signature or webhook secret");

//     return res.status(400).json({
//       success: false,
//       message: "Missing Stripe signature or webhook secret",
//     });
//   }

//   let event: any;

//   try {
//     event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);

//     console.log("Event Type:", event.type);
//   } catch (error: any) {
//     console.error("Stripe signature verification error:", error.message);

//     return res.status(400).json({
//       success: false,
//       message: "Invalid Stripe webhook signature",
//     });
//   }

//   try {
//     const result = await PaymentService.handlerStripeWebhookEvent(event);

//     return res.status(200).json({
//       success: true,
//       message: "Stripe webhook processed successfully",
//       data: result,
//     });
//   } catch (error: any) {
//     console.error("Payment webhook processing error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error processing Stripe webhook",
//     });
//   }
// };

const handlerStripeWebhookEvent = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"] as string;
  const webhookSecret = envVars.STRIPE.STRIPE_WEBHOOK_SECRET;

  console.log("Hello......................");

  if (!signature || !webhookSecret) {
    console.error("Missing Stripe signature or webhook secret");
    return res
      .status(404)
      .json({ message: "Missing Stripe signature or webhook secret" });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error: any) {
    console.error("Error processing Stripe webhook:", error.message);
    return res.status(404).json({ message: "Error processing Stripe webhook" });
  }

  try {
    const result = await PaymentService.handlerStripeWebhookEvent(event);

    return res.status(200).json({
      success: true,
      message: "Stripe webhook event processed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error handling Stripe webhook event:", error);

    return res.status(404).json({
      success: false,
      message: "Error handling Stripe webhook event",
    });
  }
};

export const PaymentController = {
  handlerStripeWebhookEvent,
};
