const express = require('express');
const router = express.Router();
const { QuestionOptions } = require('../models');

// 根据问题ID获取所有选项
router.get('/by-question/:questionId', async (req, res) => {
  try {
    const options = await QuestionOptions.findAll({
      where: {
        question_id: req.params.questionId
      }
    });
    res.json(options);
  } catch (error) {
    console.error('获取问题选项失败:', error);
    res.status(500).json({ message: '获取问题选项失败', error });
  }
});

// 根据ID获取单个选项
router.get('/:id', async (req, res) => {
  try {
    const option = await QuestionOptions.findByPk(req.params.id);
    if (!option) {
      return res.status(404).json({ message: '问题选项不存在' });
    }
    res.json(option);
  } catch (error) {
    console.error('获取问题选项失败:', error);
    res.status(500).json({ message: '获取问题选项失败', error });
  }
});

// 创建新的问题选项
router.post('/', async (req, res) => {
  try {
    const { question_id, option_text, is_correct } = req.body;
    const newOption = await QuestionOptions.create({
      question_id,
      option_text,
      is_correct,
      created_at: new Date()
    });
    res.status(201).json(newOption);
  } catch (error) {
    console.error('创建问题选项失败:', error);
    res.status(500).json({ message: '创建问题选项失败', error });
  }
});

// 批量创建问题选项
router.post('/batch', async (req, res) => {
  try {
    const options = req.body;
    if (!Array.isArray(options)) {
      return res.status(400).json({ message: '请求体必须是选项数组' });
    }
    
    const currentDate = new Date();
    const optionsWithDate = options.map(option => ({
      ...option,
      created_at: currentDate
    }));
    
    const createdOptions = await QuestionOptions.bulkCreate(optionsWithDate);
    res.status(201).json(createdOptions);
  } catch (error) {
    console.error('批量创建问题选项失败:', error);
    res.status(500).json({ message: '批量创建问题选项失败', error });
  }
});

// 更新问题选项
router.put('/:id', async (req, res) => {
  try {
    const { option_text, is_correct } = req.body;
    const option = await QuestionOptions.findByPk(req.params.id);
    
    if (!option) {
      return res.status(404).json({ message: '问题选项不存在' });
    }
    
    await option.update({ option_text, is_correct });
    res.json(option);
  } catch (error) {
    console.error('更新问题选项失败:', error);
    res.status(500).json({ message: '更新问题选项失败', error });
  }
});

// 删除问题选项
router.delete('/:id', async (req, res) => {
  try {
    const option = await QuestionOptions.findByPk(req.params.id);
    
    if (!option) {
      return res.status(404).json({ message: '问题选项不存在' });
    }
    
    await option.destroy();
    res.json({ message: '问题选项删除成功' });
  } catch (error) {
    console.error('删除问题选项失败:', error);
    res.status(500).json({ message: '删除问题选项失败', error });
  }
});

// 删除指定问题的所有选项
router.delete('/by-question/:questionId', async (req, res) => {
  try {
    await QuestionOptions.destroy({
      where: {
        question_id: req.params.questionId
      }
    });
    res.json({ message: '问题所有选项删除成功' });
  } catch (error) {
    console.error('删除问题选项失败:', error);
    res.status(500).json({ message: '删除问题选项失败', error });
  }
});

module.exports = router;
