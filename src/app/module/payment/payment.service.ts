import Stripe from "stripe";
import { prisma } from "../../lib/prisma";
import { PaymentStatus } from "../../../../generated/prisma/enums";

// const handlerStripeWebhookEvent = async (event: Stripe.Event) => {
//   console.log("Webhook Hit Successfully!");
//   switch (event.type) {
//     case "checkout.session.completed": {
//       const session = event.data.object as Stripe.Checkout.Session;

//       console.log("Checkout Session:", session.id);
//       console.log("Payment Status:", session.payment_status);

//       const appointmentId = session.metadata?.appointmentId;
//       const paymentId = session.metadata?.paymentId;

//       if (!appointmentId || !paymentId) {
//         throw new Error("Missing appointmentId or paymentId");
//       }

//       if (session.payment_status !== "paid") {
//         console.log("Payment is not completed yet");
//         break;
//       }

//       await prisma.$transaction(async (tx) => {
//         await tx.appointment.update({
//           where: {
//             id: appointmentId,
//           },
//           data: {
//             paymentStatus: PaymentStatus.PAID,
//           },
//         });

//         await tx.payment.update({
//           where: {
//             id: paymentId,
//           },
//           data: {
//             stripeEventId: event.id,
//             status: PaymentStatus.PAID,
//             paymentGatewayData: session as any,
//           },
//         });
//       });

//       console.log(`Payment completed for appointment ${appointmentId}`);

//       break;
//     }

//     case "checkout.session.expired": {
//       console.log("Checkout session expired");
//       break;
//     }

//     case "payment_intent.payment_failed": {
//       console.log("Payment failed");
//       break;
//     }

//     default: {
//       console.log(`Unhandled event type: ${event.type}`);
//     }
//   }

//   return {
//     message: `Webhook Event ${event.id} processed successfully`,
//   };
// };

const handlerStripeWebhookEvent = async (event: Stripe.Event) => {
  console.log("Webhook event:", event.type, event.id);
  const existingPayment = await prisma.payment.findFirst({
    where: {
      stripeEventId: event.id,
    },
  });

  if (existingPayment) {
    console.log(`Event ${event.id} already processed. Skipping`);
    return { message: `Event ${event.id} already processed. Skipping` };
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;

      const appointmentId = session.metadata?.appointmentId;

      const paymentId = session.metadata?.paymentId;

      if (!appointmentId || !paymentId) {
        console.error("Missing appointmentId or paymentId in session metadata");
        return {
          message: "Missing appointmentId or paymentId in session metadata",
        };
      }

      const appointment = await prisma.appointment.findUnique({
        where: {
          id: appointmentId,
        },
      });

      if (!appointment) {
        console.error(`Appointment with id ${appointmentId} not found`);
        return { message: `Appointment with id ${appointmentId} not found` };
      }

      await prisma.$transaction(async (tx) => {
        await tx.appointment.update({
          where: {
            id: appointmentId,
          },
          data: {
            paymentStatus:
              session.payment_status === "paid"
                ? PaymentStatus.PAID
                : PaymentStatus.UNPAID,
          },
        });

        await tx.payment.update({
          where: {
            id: paymentId,
          },
          data: {
            stripeEventId: event.id,
            status:
              session.payment_status === "paid"
                ? PaymentStatus.PAID
                : PaymentStatus.UNPAID,
            paymentGatewayData: session as any,
          },
        });
      });

      console.log(
        `Processed checkout.session.completed for appointment ${appointmentId} and payment ${paymentId}`,
      );
      break;
    }
    case "checkout.session.expired": {
      const session = event.data.object;

      console.log(
        `Checkout session ${session.id} expired. Marking associated payment as failed.`,
      );
      break;
    }
    case "payment_intent.payment_failed": {
      const session = event.data.object;

      console.log(
        `Payment intent ${session.id} failed. Marking associated payment as failed.`,
      );
      break;
    }
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return { message: `Webhook Event ${event.id} processed successfully` };
};

export const PaymentService = {
  handlerStripeWebhookEvent,
};
