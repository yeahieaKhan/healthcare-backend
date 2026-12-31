import { Router } from "express";
import { SpecialtyRouter } from "../module/specialty/specialty.router";
import { authRouter } from "../module/auth/auth.router";
import { UserRouter } from "../module/user/user.router";
import { DoctorRouter } from "../module/doctor/doctor.router";
import { AdminRouter } from "../module/admin/admin.router";
import { ScheduleRoutes } from "../module/schedule/schedule.router";
import { DoctorScheduleRouter } from "../module/doctorSchedule/doctorSchedule.router";
import { AppointmentRouter } from "../module/appointment/appointment.router";
import { PatientRouter } from "../module/patient/patient.router";

const router = Router();

router.use("/auth", authRouter);

router.use("/specialty", SpecialtyRouter);

router.use("/patient", PatientRouter);

//user router
router.use("/users", UserRouter);
// Doctor router
router.use("/doctors", DoctorRouter);
router.use("/admins", AdminRouter);
router.use("/schedule", ScheduleRoutes);
router.use("/doctorSchedule", DoctorScheduleRouter);
router.use("/appointments", AppointmentRouter);

export const IndexRouter = router;
