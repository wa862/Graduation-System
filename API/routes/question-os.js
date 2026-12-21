const express = require('express');
const router = express.Router();
// 添加调试日志
console.log('question-os.js 路由文件被加载');

// 正确导入模型
let QuestionOS;
try {
  const models = require('../models');
  QuestionOS = models.QuestionOS;
  console.log('QuestionOS 模型导入成功:', typeof QuestionOS);
} catch (error) {
  console.error('QuestionOS 模型导入失败:', error);
}

// 获取所有操作系统题目 - 简化版
router.get('/', function(req, res) {
  console.log('接收到操作系统题目API请求');
  res.json({
    message: "操作系统题目API",
    success: true,
    questions: []
  });
});

// 根据ID获取操作系统题目
router.get('/:id', async (req, res) => {
  try {
    const question = await QuestionOS.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ message: '操作系统题目不存在' });
    }
    res.json(question);
  } catch (error) {
    console.error('获取操作系统题目失败:', error);
    res.status(500).json({ message: '获取操作系统题目失败', error });
  }
});

// 根据章节获取操作系统题目
router.get('/chapter/:chapter', async (req, res) => {
  try {
    const questions = await QuestionOS.findAll({
      where: {
        chapter: req.params.chapter
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据章节获取操作系统题目失败:', error);
    res.status(500).json({ message: '根据章节获取操作系统题目失败', error });
  }
});

// 根据题目类型获取操作系统题目
router.get('/type/:type', async (req, res) => {
  try {
    const questions = await QuestionOS.findAll({
      where: {
        question_type: req.params.type
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据题目类型获取操作系统题目失败:', error);
    res.status(500).json({ message: '根据题目类型获取操作系统题目失败', error });
  }
});

module.exports = router;