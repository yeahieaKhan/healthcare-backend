import express from "express";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../../generated/prisma/enums";
import { AppointmentController } from "./appointment.controller";

const router = express.Router();

router.post(
  "/book-appointment",
  checkAuth(Role.PATIENT),
  AppointmentController.createBookingAppointment,
);
router.get(
  "/my-booking",
  checkAuth(Role.PATIENT, Role.DOCTOR),
  AppointmentController.getMyBookingAppoints,
);

router.patch(
  "/change-appointment-status/:id",
  checkAuth(Role.PATIENT, Role.DOCTOR, Role.ADMIN, Role.SUPER_ADMIN),
  AppointmentController.changeAppointmentStatus,
);

router.get(
  "/my-single-appointment/:id",
  checkAuth(Role.PATIENT, Role.DOCTOR),
  AppointmentController.getMySingleAppointment,
);

router.post(
  "/initiate-payment/:appointmentId",
  checkAuth(Role.PATIENT),
  AppointmentController.initiatePayment,
);

export const AppointmentRouter = router;
