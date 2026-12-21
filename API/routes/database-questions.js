const express = require('express');
const router = express.Router();
const { DatabaseInterviewQuestions } = require('../models');

// 获取所有数据库面试题
router.get('/', async (req, res) => {
  try {
    const questions = await DatabaseInterviewQuestions.findAll();
    res.json(questions);
  } catch (error) {
    console.error('获取数据库面试题失败:', error);
    res.status(500).json({ message: '获取数据库面试题失败', error });
  }
});

// 根据ID获取数据库面试题
router.get('/:id', async (req, res) => {
  try {
    const question = await DatabaseInterviewQuestions.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ message: '数据库面试题不存在' });
    }
    res.json(question);
  } catch (error) {
    console.error('获取数据库面试题失败:', error);
    res.status(500).json({ message: '获取数据库面试题失败', error });
  }
});

// 根据难度获取数据库面试题
router.get('/level/:level', async (req, res) => {
  try {
    const questions = await DatabaseInterviewQuestions.findAll({
      where: {
        star_level: req.params.level
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据难度获取数据库面试题失败:', error);
    res.status(500).json({ message: '根据难度获取数据库面试题失败', error });
  }
});

// 根据类别获取数据库面试题
router.get('/category/:category', async (req, res) => {
  try {
    const questions = await DatabaseInterviewQuestions.findAll({
      where: {
        category: req.params.category
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据类别获取数据库面试题失败:', error);
    res.status(500).json({ message: '根据类别获取数据库面试题失败', error });
  }
});

module.exports = router;