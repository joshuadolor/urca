const feedbackService = require('../services/feedbackService');

function list(req, res, next) {
  try {
    const status = req.query.status || undefined;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 200;
    const submissions = feedbackService.listAll({ status, limit });
    return res.json({ success: true, data: { submissions } });
  } catch (err) {
    next(err);
  }
}

function patchStatus(req, res, next) {
  try {
    const row = feedbackService.updateStatus(req.params.id, req.body.status);
    return res.json({ success: true, data: { submission: row } });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, patchStatus };
