const express = require('express');
const router = express.Router();
const { QuestionCategories } = require('../models');

// 获取所有问题分类
router.get('/', async (req, res) => {
  try {
    const categories = await QuestionCategories.findAll();
    res.json(categories);
  } catch (error) {
    console.error('获取问题分类失败:', error);
    res.status(500).json({ message: '获取问题分类失败', error });
  }
});

// 根据ID获取问题分类
router.get('/:id', async (req, res) => {
  try {
    const category = await QuestionCategories.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ message: '问题分类不存在' });
    }
    res.json(category);
  } catch (error) {
    console.error('获取问题分类失败:', error);
    res.status(500).json({ message: '获取问题分类失败', error });
  }
});

// 创建新的问题分类
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    const newCategory = await QuestionCategories.create({
      name,
      created_at: new Date()
    });
    res.status(201).json(newCategory);
  } catch (error) {
    console.error('创建问题分类失败:', error);
    res.status(500).json({ message: '创建问题分类失败', error });
  }
});

// 更新问题分类
router.put('/:id', async (req, res) => {
  try {
    const { name } = req.body;
    const category = await QuestionCategories.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: '问题分类不存在' });
    }
    
    await category.update({ name });
    res.json(category);
  } catch (error) {
    console.error('更新问题分类失败:', error);
    res.status(500).json({ message: '更新问题分类失败', error });
  }
});

// 删除问题分类
router.delete('/:id', async (req, res) => {
  try {
    const category = await QuestionCategories.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: '问题分类不存在' });
    }
    
    await category.destroy();
    res.json({ message: '问题分类删除成功' });
  } catch (error) {
    console.error('删除问题分类失败:', error);
    res.status(500).json({ message: '删除问题分类失败', error });
  }
});

module.exports = router;
