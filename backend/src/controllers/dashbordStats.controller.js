import { Patient } from "../models/patient.model.js";
import { Visit } from "../models/visit.model.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user._id;

    // 1. Build filters according to logged-in role
    let patientFilter = {};
    let visitFilter = {};

    if (req.user.role === "doctor") {
      // Doctor sees only assigned patients
      patientFilter = {
        assignedDoctor: userId,
      };

      // Doctor sees only visits created by them
      visitFilter = {
        createdBy: userId,
      };
    }

    // 2. Count patients
    const totalPatients = await Patient.countDocuments(patientFilter);

    // 3. Count visits
    const totalVisits = await Visit.countDocuments(visitFilter);

    // 4. Calculate financial statistics
    const result = await Visit.aggregate([
      {
        $match: visitFilter,
      },
      {
        $group: {
          _id: null,
          totalActualCost: {
            $sum: "$totalActualCost",
          },
          totalCharged: {
            $sum: "$totalCharged",
          },
        },
      },
    ]);

    // 5. Extract aggregation results
    const totalActualCost = result[0]?.totalActualCost || 0;
    const totalCharged = result[0]?.totalCharged || 0;

    // 6. Calculate profit
    const totalProfit = totalCharged - totalActualCost;

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Dashboard stats fetched successfully",
      data: {
        totalPatients,
        totalVisits,
        totalActualCost,
        totalCharged,
        totalProfit,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
