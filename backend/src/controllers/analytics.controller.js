import { Visit } from "../models/visit.model.js";
import { generateYearlyPDF } from "../utils/generateYearlyPdf.js";
import { generateMonthlyPDF } from "../utils/genetrateMonthPdf.js";
export const getMonthlyAnalytics = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    const startDate = new Date(selectedYear, selectedMonth - 1, 1);
    const endDate = new Date(selectedYear, selectedMonth, 1);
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

    const visits = await Visit.find({
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce((total, visit) => {
      return total + visit.totalActualCost;
    }, 0);

    const totalCharged = visits.reduce((total, visit) => {
      return total + visit.totalCharged;
    }, 0);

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

    const visits = await Visit.find({
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    const totalActualCost = visits.reduce((total, visit) => {
      return total + visit.totalActualCost;
    }, 0);

    const totalCharged = visits.reduce((total, visit) => {
      return total + visit.totalCharged;
    }, 0);

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    const monthlyBreakdown = await Visit.aggregate([
      {
        $match: {
          visitDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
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

export const downloadMonthlyPDF = async (req, res, next) => {
  console.log("Monthly PDF controller called");

  try {
    const { month, year } = req.query;

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    // Validate month and year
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

    // Create date range
    const startDate = new Date(selectedYear, selectedMonth - 1, 1);
    const endDate = new Date(selectedYear, selectedMonth, 1);

    // Fetch monthly visits
    const visits = await Visit.find({
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    // Calculate totals
    const totalActualCost = visits.reduce((total, visit) => {
      return total + visit.totalActualCost;
    }, 0);

    const totalCharged = visits.reduce((total, visit) => {
      return total + visit.totalCharged;
    }, 0);

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    // Prepare PDF data
    const reportData = {
      selectedMonth,
      selectedYear,
      totalVisits,
      totalActualCost,
      totalCharged,
      totalProfit,
      visits,
    };

    // Generate PDF
    generateMonthlyPDF(res, reportData);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const downloadYearlyPDF = async (req, res, next) => {
  try {
    const { year } = req.query;
    const selectedYear = Number(year);

    // 1. Validate year
    if (!Number.isInteger(selectedYear) || selectedYear < 2000) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid year",
      });
    }

    // 2. Create date range
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear + 1, 0, 1);

    // 3. Fetch all visits for the selected year
    const visits = await Visit.find({
      visitDate: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("patient", "name")
      .sort({ visitDate: 1 });

    // 4. Calculate yearly totals
    const totalActualCost = visits.reduce((total, visit) => {
      return total + visit.totalActualCost;
    }, 0);

    const totalCharged = visits.reduce((total, visit) => {
      return total + visit.totalCharged;
    }, 0);

    const totalProfit = totalCharged - totalActualCost;
    const totalVisits = visits.length;

    // 5. Calculate monthly breakdown
    const monthlyBreakdown = await Visit.aggregate([
      {
        $match: {
          visitDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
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
        $sort: { _id: 1 },
      },
    ]);

    // 6. Prepare report data
    const reportData = {
      selectedYear,
      totalVisits,
      totalActualCost,
      totalCharged,
      totalProfit,
      visits,
      monthlyBreakdown,
    };

    // 7. Generate PDF
    generateYearlyPDF(res, reportData);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
