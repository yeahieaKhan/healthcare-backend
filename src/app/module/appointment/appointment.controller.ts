import { Request, Response } from "express";
import { AppointmentBookingService } from "./appointment.service";
import { IRequestUser } from "../../interfaces/requestUser";

const createBookingAppointment = async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const user = req.user;
    const result = await AppointmentBookingService.bookAppointment(
      payload,
      user,
    );
    return res.status(201).json({
      success: true,
      message: "Appointment booking successfully",
      date: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Something went wrong",
      error: error,
    });
  }
};

const getMyBookingAppoints = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const result = await AppointmentBookingService.getMyBookingAppoints(user);
    return res.status(201).json({
      success: true,
      message: "Appointment booking successfully",
      date: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Something went wrong",
      error: error,
    });
  }
};

const changeAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const appointmentId = req.params.id;
    const payload = req.body;
    const user = req.user;
    const result = await AppointmentBookingService.changeAppointmentStatus(
      appointmentId as string,
      payload,
      user,
    );
    return res.status(201).json({
      success: true,
      message: "Appointment booking successfully",
      date: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Something went wrong",
      error: error,
    });
  }
};

const getMySingleAppointment = async (req: Request, res: Response) => {
  try {
    const appointmentId = req.params.id as string;
    const user = req.user as IRequestUser;

    const result = await AppointmentBookingService.getMySingleAppointment(
      appointmentId,
      user,
    );

    res.status(200).json({
      success: true,
      message: "Appointment retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(200).json({
      success: true,
      message: "Appointment retrieved failed!",
    });
  }
};

export const AppointmentController = {
  createBookingAppointment,
  getMyBookingAppoints,
  changeAppointmentStatus,
  getMySingleAppointment,
};
