const PanelMetrics = require("../models/PanelMetrics");

exports.getDashboardMetrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const metrics = await PanelMetrics.findOne({ user_id: userId })
      .sort({ timestamp: -1 })
      .lean();

    if (!metrics) {
      return res.status(200).json({
        success: true,
        data: {
          current_output: 0,
          peak_output: 0,
          system_efficiency: 0,
          temperature: 0,
          energy_saved: 0,
          hourly_output: [],
          daily_production: [],
          energy_distribution: [],
        },
      });
    }

    const processedMetrics = {
      ...metrics,
      hourly_output: metrics.hourly_output || [],
      daily_production: metrics.daily_production || [],
      energy_distribution: metrics.energy_distribution || [],
    };

    res.status(200).json({
      success: true,
      data: processedMetrics,
    });
  } catch (error) {
    console.error("Metrics fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching metrics data",
    });
  }
};

exports.getHistoricalMetrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { from, to, limit } = req.query;

    const query = { user_id: userId };
    if (from || to) {
      query.timestamp = {};
      if (from) query.timestamp.$gte = new Date(from);
      if (to) query.timestamp.$lte = new Date(to);
    }

    const metrics = await PanelMetrics.find(query)
      .sort({ timestamp: -1 })
      .limit(Math.min(Number(limit) || 100, 500))
      .lean();

    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    console.error("Historical metrics fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching historical metrics data",
    });
  }
};

exports.saveMetrics = async (req, res) => {
  try {
    const {
      device_id,
      current_output,
      peak_output,
      system_efficiency,
      temperature,
      energy_saved,
      hourly_output,
      daily_production,
      energy_distribution,
    } = req.body;

    if (!device_id) {
      return res
        .status(400)
        .json({ success: false, message: "device_id is required" });
    }

    const metrics = await PanelMetrics.create({
      user_id: req.user.id,
      device_id,
      current_output,
      peak_output,
      system_efficiency,
      temperature,
      energy_saved,
      hourly_output,
      daily_production,
      energy_distribution,
    });

    res.status(201).json({ success: true, data: metrics });
  } catch (error) {
    console.error("Save metrics error:", error);
    res.status(500).json({
      success: false,
      message: "Error saving metrics data",
    });
  }
};
