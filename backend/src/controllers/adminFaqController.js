const faqService = require('../services/faqService');

function createTopic(req, res, next) {
  try {
    const topic = faqService.createTopic(req.body);
    return res.status(201).json({ success: true, data: { topic } });
  } catch (err) {
    next(err);
  }
}

function updateTopic(req, res, next) {
  try {
    const topic = faqService.updateTopic(req.params.id, req.body);
    return res.json({ success: true, data: { topic } });
  } catch (err) {
    next(err);
  }
}

function deleteTopic(req, res, next) {
  try {
    faqService.deleteTopic(req.params.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

function createQuestion(req, res, next) {
  try {
    const question = faqService.createQuestion(req.body);
    return res.status(201).json({ success: true, data: { question } });
  } catch (err) {
    next(err);
  }
}

function updateQuestion(req, res, next) {
  try {
    const question = faqService.updateQuestion(req.params.id, req.body);
    return res.json({ success: true, data: { question } });
  } catch (err) {
    next(err);
  }
}

function deleteQuestion(req, res, next) {
  try {
    faqService.deleteQuestion(req.params.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTopic,
  updateTopic,
  deleteTopic,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
