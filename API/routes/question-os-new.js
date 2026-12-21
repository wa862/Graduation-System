const express = require('express');
const router = express.Router();
const { QuestionOSNew } = require('../models');

// 获取所有操作系统问题
router.get('/', async (req, res) => {
  try {
    const questions = await QuestionOSNew.findAll();
    res.json(questions);
  } catch (error) {
    console.error('获取操作系统问题失败:', error);
    res.status(500).json({ message: '获取操作系统问题失败', error });
  }
});

// 根据ID获取操作系统问题
router.get('/:id', async (req, res) => {
  try {
    const question = await QuestionOSNew.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ message: '操作系统问题不存在' });
    }
    res.json(question);
  } catch (error) {
    console.error('获取操作系统问题失败:', error);
    res.status(500).json({ message: '获取操作系统问题失败', error });
  }
});

// 根据章节获取操作系统问题
router.get('/chapter/:chapter', async (req, res) => {
  try {
    const questions = await QuestionOSNew.findAll({
      where: {
        chapter: req.params.chapter
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据章节获取操作系统问题失败:', error);
    res.status(500).json({ message: '根据章节获取操作系统问题失败', error });
  }
});

// 根据问题类型获取操作系统问题
router.get('/type/:questionType', async (req, res) => {
  try {
    const questions = await QuestionOSNew.findAll({
      where: {
        question_type: req.params.questionType
      }
    });
    res.json(questions);
  } catch (error) {
    console.error('根据问题类型获取操作系统问题失败:', error);
    res.status(500).json({ message: '根据问题类型获取操作系统问题失败', error });
  }
});

// 创建新的操作系统问题
router.post('/', async (req, res) => {
  try {
    const { question_type, question_content, answer, chapter } = req.body;
    const newQuestion = await QuestionOSNew.create({
      question_type,
      question_content,
      answer,
      chapter,
      created_time: new Date()
    });
    res.status(201).json(newQuestion);
  } catch (error) {
    console.error('创建操作系统问题失败:', error);
    res.status(500).json({ message: '创建操作系统问题失败', error });
  }
});

// 更新操作系统问题
router.put('/:id', async (req, res) => {
  try {
    const { question_type, question_content, answer, chapter } = req.body;
    const question = await QuestionOSNew.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: '操作系统问题不存在' });
    }
    
    await question.update({ 
      question_type, 
      question_content, 
      answer, 
      chapter 
    });
    res.json(question);
  } catch (error) {
    console.error('更新操作系统问题失败:', error);
    res.status(500).json({ message: '更新操作系统问题失败', error });
  }
});

// 删除操作系统问题
router.delete('/:id', async (req, res) => {
  try {
    const question = await QuestionOSNew.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: '操作系统问题不存在' });
    }
    
    await question.destroy();
    res.json({ message: '操作系统问题删除成功' });
  } catch (error) {
    console.error('删除操作系统问题失败:', error);
    res.status(500).json({ message: '删除操作系统问题失败', error });
  }
});

module.exports = router;
