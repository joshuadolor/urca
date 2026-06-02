const faqService = require('../services/faqService');

function listTopics(req, res, next) {
  try {
    const topics = faqService.getTopics();
    return res.json({ success: true, data: { topics } });
  } catch (err) {
    next(err);
  }
}

function listQuestions(req, res, next) {
  try {
    const topicId = req.query.topicId || req.query.topicSlug || null;
    const questions = faqService.getQuestions(topicId);
    return res.json({ success: true, data: { questions } });
  } catch (err) {
    next(err);
  }
}

function getQuestion(req, res, next) {
  try {
    const question = faqService.getQuestionByIdOrSlug(req.params.idOrSlug);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });
    return res.json({ success: true, data: { question } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTopics,
  listQuestions,
  getQuestion,
};
