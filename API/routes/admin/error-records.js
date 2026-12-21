const express = require('express');
const router = express.Router();
const { UserErrorQuestions } = require('../../models');
const sequelize = require('../../database');
const { Op, Sequelize } = require('sequelize');

// 获取所有错误记录列表（管理员权限）
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let whereCondition = {};
    if (search) {
      whereCondition = {
        [Op.or]: [
          { user_id: { [Op.like]: `%${search}%` } },
          { question_id: { [Op.like]: `%${search}%` } }
        ]
      };
    }
    
    const { count, rows } = await UserErrorQuestions.findAndCountAll({
      where: whereCondition,
      order: [['error_time', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    res.json({
      total: count,
      records: rows,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('获取错误记录列表失败:', error);
    res.status(500).json({ message: '获取错误记录列表失败', error });
  }
});

// 获取错题统计数据
router.get('/statistics', async (req, res) => {
  try {
    const { Op } = require('sequelize');
    
    // 获取总错题数
    const totalErrors = await UserErrorQuestions.count();
    
    // 获取错题用户数（去重）
    const userCount = await UserErrorQuestions.count({
      distinct: true,
      col: 'user_id'
    });
    
    // 获取最常错的题目TOP10
    const topErrorQuestions = await UserErrorQuestions.findAll({
      attributes: [
        'question_id',
        [Sequelize.fn('COUNT', Sequelize.col('question_id')), 'error_count']
      ],
      group: 'question_id',
      order: [[Sequelize.fn('COUNT', Sequelize.col('question_id')), 'DESC']],
      limit: 10
    });
    
    // 获取最近7天的错题趋势
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyTrend = await UserErrorQuestions.findAll({
      attributes: [
        [Sequelize.fn('DATE', Sequelize.col('error_time')), 'date'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      where: {
        error_time: {
          [Op.gte]: sevenDaysAgo
        }
      },
      group: [Sequelize.fn('DATE', Sequelize.col('error_time'))],
      order: [[Sequelize.fn('DATE', Sequelize.col('error_time')), 'ASC']]
    });
    
    res.json({
      totalErrors,
      userCount,
      topErrorQuestions: topErrorQuestions.map(item => ({
        questionId: item.question_id,
        errorCount: item.dataValues.error_count
      })),
      dailyTrend: dailyTrend.map(item => ({
        date: item.dataValues.date,
        count: item.dataValues.count
      }))
    });
  } catch (error) {
    console.error('获取错题统计数据失败:', error);
    res.status(500).json({ message: '获取错题统计数据失败', error });
  }
});

// 获取单条错题记录详情
router.get('/:id', async (req, res) => {
  try {
    const record = await UserErrorQuestions.findByPk(req.params.id);

    if (!record) {
      return res.status(404).json({ message: '错误记录不存在' });
    }

    res.json({ record });
  } catch (error) {
    console.error('获取错题记录详情失败:', error);
    res.status(500).json({ message: '获取错题记录详情失败', error });
  }
});

// 批量删除错题记录
router.delete('/batch', async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: '请提供有效的记录ID列表' });
    }
    
    const affectedRows = await UserErrorQuestions.destroy({
      where: {
        id: ids
      }
    });
    
    res.json({ 
      message: '批量删除成功', 
      affectedRows 
    });
  } catch (error) {
    console.error('批量删除错题记录失败:', error);
    res.status(500).json({ message: '批量删除错题记录失败', error });
  }
});

// 清空所有错题记录
router.delete('/all', async (req, res) => {
  try {
    const affectedRows = await UserErrorQuestions.destroy({
      where: {}
    });
    
    res.json({ 
      message: '清空所有错题记录成功', 
      affectedRows 
    });
  } catch (error) {
    console.error('清空错题记录失败:', error);
    res.status(500).json({ message: '清空错题记录失败', error });
  }
});

// 删除单条错题记录
router.delete('/:id', async (req, res) => {
  try {
    const record = await UserErrorQuestions.findByPk(req.params.id);
    
    if (!record) {
      return res.status(404).json({ message: '错误记录不存在' });
    }
    
    await record.destroy();
    res.json({ message: '错题记录删除成功' });
  } catch (error) {
    console.error('删除错题记录失败:', error);
    res.status(500).json({ message: '删除错题记录失败', error });
  }
});

module.exports = router;
