const feedbackService = require('../services/feedbackService');

function submit(req, res, next) {
  try {
    const row = feedbackService.submit(req.user || null, req.body);
    return res.status(201).json({
      success: true,
      data: {
        id: row.id,
        type: row.type,
        createdAt: row.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { submit };
