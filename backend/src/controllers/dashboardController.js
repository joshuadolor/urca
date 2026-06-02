const dashboardService = require('../services/dashboardService');

async function getHome(req, res, next) {
  try {
    const dateParam = req.query.date;
    const data = await dashboardService.getDashboard(dateParam || new Date());
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHome,
};
