const express = require('express');
const router = express.Router();
// 添加调试日志
console.log('interview-questions.js 路由文件被加载');

// 正确导入模型
let QuestionDb, QuestionOS;
try {
  const models = require('../models');
  QuestionDb = models.QuestionDb;
  QuestionOS = models.QuestionOS;
  console.log('QuestionDb 和 QuestionOS 模型导入成功');
} catch (error) {
  console.error('模型导入失败:', error);
}

// 获取题目分类
router.get('/categories', async (req, res) => {
  try {
    console.log('接收到获取题目分类的请求');
    
    // 从数据库中获取所有题目，然后提取唯一的分类
    const [dbQuestions, osQuestions] = await Promise.all([
      QuestionDb.findAll(),
      QuestionOS.findAll()
    ]);
    
    // 合并所有题目
    const allQuestions = [...dbQuestions, ...osQuestions];
    
    // 提取唯一的分类
    const categories = [...new Set(allQuestions.map(q => q.question_type).filter(Boolean))];
    
    console.log('获取到的分类:', categories);
    
    // 设置响应头确保中文正常显示
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
      success: true,
      categories: categories
    });
  } catch (error) {
    console.error('获取题目分类失败:', error);
    res.status(500).json({
      success: false,
      message: '获取题目分类失败',
      error: error.message
    });
  }
});

// 根据类型获取题目
router.get('/type/:type', async (req, res) => {
  try {
    const type = req.params.type;
    console.log('接收到根据类型获取题目的请求，类型:', type);
    
    let questions;
    
    if (type === 'all') {
      // 获取所有类型的题目
      const [dbQuestions, osQuestions] = await Promise.all([
        QuestionDb.findAll(),
        QuestionOS.findAll()
      ]);
      questions = [...dbQuestions, ...osQuestions];
    } else {
      // 根据特定类型获取题目
      const [dbQuestions, osQuestions] = await Promise.all([
        QuestionDb.findAll({ where: { question_type: type } }),
        QuestionOS.findAll({ where: { question_type: type } })
      ]);
      questions = [...dbQuestions, ...osQuestions];
    }
    
    console.log(`获取到的题目数量: ${questions.length}`);
    
    // 设置响应头确保中文正常显示
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
      success: true,
      questions: questions
    });
  } catch (error) {
    console.error('根据类型获取题目失败:', error);
    res.status(500).json({
      success: false,
      message: '获取题目失败',
      error: error.message
    });
  }
});

// 获取随机题目
router.get('/random', async (req, res) => {
  try {
    const { type, count = 10, minDifficulty, maxDifficulty } = req.query;
    console.log('接收到获取随机题目的请求，参数:', { type, count, minDifficulty, maxDifficulty });
    
    let questions;
    
    if (type && type !== 'all') {
      // 根据特定类型获取题目
      const [dbQuestions, osQuestions] = await Promise.all([
        QuestionDb.findAll({ where: { question_type: type } }),
        QuestionOS.findAll({ where: { question_type: type } })
      ]);
      questions = [...dbQuestions, ...osQuestions];
    } else {
      // 获取所有类型的题目
      const [dbQuestions, osQuestions] = await Promise.all([
        QuestionDb.findAll(),
        QuestionOS.findAll()
      ]);
      questions = [...dbQuestions, ...osQuestions];
    }
    
    // 如果有难度过滤条件，这里可以添加过滤逻辑
    
    // 随机排序并限制数量
    const randomQuestions = questions
      .sort(() => 0.5 - Math.random())
      .slice(0, parseInt(count, 10));
    
    console.log(`获取到的随机题目数量: ${randomQuestions.length}`);
    
    // 设置响应头确保中文正常显示
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json({
      success: true,
      questions: randomQuestions
    });
  } catch (error) {
    console.error('获取随机题目失败:', error);
    res.status(500).json({
      success: false,
      message: '获取随机题目失败',
      error: error.message
    });
  }
});

module.exports = router;
