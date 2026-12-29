import express from "express";
import cors from "cors";

import { IndexRouter } from "./app/routes";
import { globalErrorHandler } from "./app/middleware/globarErrorHandler";
import notFound from "./app/middleware/notFound";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./app/lib/auth";
import path from "path";
import { PaymentController } from "./app/module/payment/payment.controller";
import cron from "node-cron";
import { AppointmentBookingService } from "./app/module/appointment/appointment.service";

const app = express();

app.set("view engine", "ejs");
app.set("views", path.resolve(process.cwd(), `src/app/template`));

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  PaymentController.handlerStripeWebhookEvent,
);
app.use("/api/auth", toNodeHandler(auth));

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// cron.schedule("*/25 * * * *", async () => {
//   try {
//     console.log("Running cron job to cancel unpaid appointments...");
//     await AppointmentBookingService.cancelUnpaidAppointments();
//   } catch (error: any) {
//     console.error(
//       "Error occurred while canceling unpaid appointments:",
//       error.message,
//     );
//   }
// });

app.use("/api/v1", IndexRouter);

app.use(globalErrorHandler);
app.use(notFound);
export default app;
