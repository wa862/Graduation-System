const express = require('express');
const router = express.Router();
const { QuestionTags } = require('../models');

// 获取所有问题标签
router.get('/', async (req, res) => {
  try {
    const tags = await QuestionTags.findAll();
    res.json(tags);
  } catch (error) {
    console.error('获取问题标签失败:', error);
    res.status(500).json({ message: '获取问题标签失败', error });
  }
});

// 根据ID获取问题标签
router.get('/:id', async (req, res) => {
  try {
    const tag = await QuestionTags.findByPk(req.params.id);
    if (!tag) {
      return res.status(404).json({ message: '问题标签不存在' });
    }
    res.json(tag);
  } catch (error) {
    console.error('获取问题标签失败:', error);
    res.status(500).json({ message: '获取问题标签失败', error });
  }
});

// 创建新的问题标签
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    const newTag = await QuestionTags.create({
      name,
      created_at: new Date()
    });
    res.status(201).json(newTag);
  } catch (error) {
    console.error('创建问题标签失败:', error);
    res.status(500).json({ message: '创建问题标签失败', error });
  }
});

// 更新问题标签
router.put('/:id', async (req, res) => {
  try {
    const { name } = req.body;
    const tag = await QuestionTags.findByPk(req.params.id);
    
    if (!tag) {
      return res.status(404).json({ message: '问题标签不存在' });
    }
    
    await tag.update({ name });
    res.json(tag);
  } catch (error) {
    console.error('更新问题标签失败:', error);
    res.status(500).json({ message: '更新问题标签失败', error });
  }
});

// 删除问题标签
router.delete('/:id', async (req, res) => {
  try {
    const tag = await QuestionTags.findByPk(req.params.id);
    
    if (!tag) {
      return res.status(404).json({ message: '问题标签不存在' });
    }
    
    await tag.destroy();
    res.json({ message: '问题标签删除成功' });
  } catch (error) {
    console.error('删除问题标签失败:', error);
    res.status(500).json({ message: '删除问题标签失败', error });
  }
});

module.exports = router;
