import { Request, Response } from "express";
import { PatientService } from "./patient.service";
import { IRequestUser } from "../../interfaces/requestUser";


const updateMyProfile = async (req: Request, res: Response) => {
  try {
    const user = req.user as IRequestUser;
    const payload = req.body;

    const result = await PatientService.updateMyProfile(user, payload);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Update profile error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update profile",
    });
  }
};

export const PatientController = {
  updateMyProfile,
};
