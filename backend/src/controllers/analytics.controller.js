import { Visit } from "../models/visit.model.js";
import { generateYearlyPDF } from "../utils/generateYearlyPdf.js";
import { generateMonthlyPDF } from "../utils/genetrateMonthPdf.js";

// Reusable filter for logged-in users
const getVisitFilter = (req) => {
  if (req.user.role === "doctor") {
    return {
      createdBy: req.user.userId || req.user._id,
    };
  }

  // Admin and Accountant can see clinic-wide records
  return {};
};

// 1. Monthly Analytics
export const getMonthlyAnalytics = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month and year",
      });
    }

    const startDate = new Date(selectedYear, selectedMonth - 1, 1);
    const endDate = new Date(selectedYear, selectedMonth, 1);

    const visitFilter = {
      ...getVisitFilter(req),
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    };

    const visits = await Visit.find(visitFilter)
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce(
      (total, visit) => total + visit.totalActualCost,
      0,
    );

    const totalCharged = visits.reduce(
      (total, visit) => total + visit.totalCharged,
      0,
    );

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    return res.status(200).json({
      success: true,
      data: {
        selectedMonth,
        selectedYear,
        totalVisits,
        totalActualCost,
        totalCharged,
        totalProfit,
        visits,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Yearly Analytics
export const getYearlyAnalytics = async (req, res, next) => {
  try {
    const { year } = req.query;
    const selectedYear = Number(year);

    if (!Number.isInteger(selectedYear) || selectedYear < 2000) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid year",
      });
    }

    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear + 1, 0, 1);

    const visitFilter = {
      ...getVisitFilter(req),
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    };

    const visits = await Visit.find(visitFilter)
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce(
      (total, visit) => total + visit.totalActualCost,
      0,
    );

    const totalCharged = visits.reduce(
      (total, visit) => total + visit.totalCharged,
      0,
    );

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    // Monthly breakdown using the same ownership filter
    const monthlyBreakdown = await Visit.aggregate([
      {
        $match: visitFilter,
      },
      {
        $group: {
          _id: { $month: "$visitDate" },
          totalVisits: { $sum: 1 },
          totalActualCost: { $sum: "$totalActualCost" },
          totalCharged: { $sum: "$totalCharged" },
        },
      },
      {
        $addFields: {
          totalProfit: {
            $subtract: ["$totalCharged", "$totalActualCost"],
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Yearly analytics fetched successfully",
      data: {
        selectedYear,
        totalVisits,
        totalActualCost,
        totalCharged,
        totalProfit,
        visits,
        monthlyBreakdown,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Monthly PDF Report
export const downloadMonthlyPDF = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month and year",
      });
    }

    const startDate = new Date(selectedYear, selectedMonth - 1, 1);
    const endDate = new Date(selectedYear, selectedMonth, 1);

    const visitFilter = {
      ...getVisitFilter(req),
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    };

    const visits = await Visit.find(visitFilter)
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce(
      (total, visit) => total + visit.totalActualCost,
      0,
    );

    const totalCharged = visits.reduce(
      (total, visit) => total + visit.totalCharged,
      0,
    );

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    const reportData = {
      selectedMonth,
      selectedYear,
      totalVisits,
      totalActualCost,
      totalCharged,
      totalProfit,
      visits,
    };

    generateMonthlyPDF(res, reportData);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Yearly PDF Report
export const downloadYearlyPDF = async (req, res, next) => {
  try {
    const { year } = req.query;
    const selectedYear = Number(year);

    if (!Number.isInteger(selectedYear) || selectedYear < 2000) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid year",
      });
    }

    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear + 1, 0, 1);

    const visitFilter = {
      ...getVisitFilter(req),
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    };

    const visits = await Visit.find(visitFilter)
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce(
      (total, visit) => total + visit.totalActualCost,
      0,
    );

    const totalCharged = visits.reduce(
      (total, visit) => total + visit.totalCharged,
      0,
    );

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    // Monthly breakdown with the same ownership filter
    const monthlyBreakdown = await Visit.aggregate([
      {
        $match: visitFilter,
      },
      {
        $group: {
          _id: { $month: "$visitDate" },
          totalVisits: { $sum: 1 },
          totalActualCost: { $sum: "$totalActualCost" },
          totalCharged: { $sum: "$totalCharged" },
        },
      },
      {
        $addFields: {
          totalProfit: {
            $subtract: ["$totalCharged", "$totalActualCost"],
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    const reportData = {
      selectedYear,
      totalVisits,
      totalActualCost,
      totalCharged,
      totalProfit,
      visits,
      monthlyBreakdown,
    };

    generateYearlyPDF(res, reportData);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
