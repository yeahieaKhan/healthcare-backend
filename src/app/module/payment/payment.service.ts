import Stripe from "stripe";
import { prisma } from "../../lib/prisma";
import { PaymentStatus } from "../../../../generated/prisma/enums";

const handlerStripeWebhookEvent = async (event: Stripe.Event) => {
  console.log("Webhook Hit Successfully!");
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      console.log("Checkout Session:", session.id);
      console.log("Payment Status:", session.payment_status);

      const appointmentId = session.metadata?.appointmentId;
      const paymentId = session.metadata?.paymentId;

      if (!appointmentId || !paymentId) {
        throw new Error("Missing appointmentId or paymentId");
      }

      if (session.payment_status !== "paid") {
        console.log("Payment is not completed yet");
        break;
      }

      await prisma.$transaction(async (tx) => {
        await tx.appointment.update({
          where: {
            id: appointmentId,
          },
          data: {
            paymentStatus: PaymentStatus.PAID,
          },
        });

        await tx.payment.update({
          where: {
            id: paymentId,
          },
          data: {
            stripeEventId: event.id,
            status: PaymentStatus.PAID,
            paymentGatewayData: session as any,
          },
        });
      });

      console.log(`Payment completed for appointment ${appointmentId}`);

      break;
    }

    case "checkout.session.expired": {
      console.log("Checkout session expired");
      break;
    }

    case "payment_intent.payment_failed": {
      console.log("Payment failed");
      break;
    }

    default: {
      console.log(`Unhandled event type: ${event.type}`);
    }
  }

  return {
    message: `Webhook Event ${event.id} processed successfully`,
  };
};

export const PaymentService = {
  handlerStripeWebhookEvent,
};
