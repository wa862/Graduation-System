const express = require('express');
const router = express.Router();
// 添加调试日志
console.log('question-db.js 路由文件被加载');

// 正确导入模型
let QuestionDb;
try {
  const models = require('../models');
  QuestionDb = models.QuestionDb;
  console.log('QuestionDb 模型导入成功:', typeof QuestionDb);
} catch (error) {
  console.error('QuestionDb 模型导入失败:', error);
}

// 获取所有题目 - 简化版（与question-os.js保持一致的结构）
router.get('/', function(req, res) {
  console.log('接收到数据库题目API请求');
  res.json({
    message: "数据库题目API",
    success: true,
    questions: []
  });
});

// 根据ID获取题目
router.get('/:id', async (req, res) => {
  try {
    const question = await QuestionDb.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ message: '题目不存在' });
    }
    res.json(question);
  } catch (error) {
    console.error('获取题目失败:', error);
    res.status(500).json({ message: '获取题目失败', error });
  }
});

// 根据章节获取题目
router.get('/chapter/:chapter', async (req, res) => {
  try {
    const questions = await QuestionDb.findAll({
      where: {
        chapter: req.params.chapter
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据章节获取题目失败:', error);
    res.status(500).json({ message: '根据章节获取题目失败', error });
  }
});

// 根据题型获取题目
router.get('/type/:type', async (req, res) => {
  try {
    const questions = await QuestionDb.findAll({
      where: {
        question_type: req.params.type
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据题型获取题目失败:', error);
    res.status(500).json({ message: '根据题型获取题目失败', error });
  }
});

module.exports = router;