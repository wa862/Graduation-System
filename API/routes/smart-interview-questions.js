const express = require('express');
const { Op } = require('sequelize');
const { SmartInterviewQuestion } = require('../models');

const router = express.Router();

const normalizeQuestion = (item) => ({
  id: item.id,
  module: item.module,
  role: item.role,
  companySize: item.company_size,
  companyType: item.company_type,
  difficulty: item.difficulty,
  question: item.question,
  answer: item.answer,
  keyPoints: item.key_points,
  scoringKeywords: item.scoring_keywords,
  sourceName: item.source_name,
  sourceUrl: item.source_url,
  sourceDate: item.source_date,
  trendYear: item.trend_year,
});

router.get('/', async (req, res) => {
  try {
    const {
      module,
      role,
      companySize,
      companyType,
      keyword,
      year = 2026,
      page = 1,
      limit = 20
    } = req.query;

    const where = {};
    if (module) where.module = module;
    if (role) where.role = { [Op.like]: `%${role}%` };
    if (companySize) where.company_size = companySize;
    if (companyType) where.company_type = companyType;
    if (year) where.trend_year = Number(year);
    if (keyword) {
      where[Op.or] = [
        { question: { [Op.like]: `%${keyword}%` } },
        { answer: { [Op.like]: `%${keyword}%` } },
        { module: { [Op.like]: `%${keyword}%` } },
        { role: { [Op.like]: `%${keyword}%` } },
      ];
    }

    const safeLimit = Math.min(Number(limit) || 20, 100);
    const safePage = Math.max(Number(page) || 1, 1);

    const { count, rows } = await SmartInterviewQuestion.findAndCountAll({
      where,
      order: [['difficulty', 'DESC'], ['updated_time', 'DESC']],
      limit: safeLimit,
      offset: (safePage - 1) * safeLimit,
    });

    res.json({
      success: true,
      total: count,
      page: safePage,
      limit: safeLimit,
      questions: rows.map(normalizeQuestion),
    });
  } catch (error) {
    console.error('获取智能面试题失败:', error);
    res.status(500).json({ success: false, message: '获取智能面试题失败', error: error.message });
  }
});

router.get('/facets', async (req, res) => {
  try {
    const questions = await SmartInterviewQuestion.findAll();
    const modules = [...new Set(questions.map(q => q.module).filter(Boolean))];
    const roles = [...new Set(questions.map(q => q.role).filter(Boolean))];
    res.json({
      success: true,
      modules,
      roles,
      companySizes: ['small', 'medium', 'large'],
      companyTypes: ['state_owned', 'private', 'foreign'],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取筛选项失败', error: error.message });
  }
});

router.get('/recommend', async (req, res) => {
  try {
    const { role = '', companySize, companyType, limit = 10 } = req.query;
    const where = {};
    if (role) where.role = { [Op.like]: `%${role}%` };
    if (companySize) where.company_size = companySize;
    if (companyType) where.company_type = companyType;

    const questions = await SmartInterviewQuestion.findAll({
      where,
      order: [['difficulty', 'DESC']],
      limit: Number(limit) || 10,
    });

    const modules = {};
    questions.forEach(q => {
      modules[q.module] = (modules[q.module] || 0) + 1;
    });

    res.json({
      success: true,
      matchProfile: {
        role,
        companySize,
        companyType,
        hotModules: Object.entries(modules)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count })),
      },
      questions: questions.map(normalizeQuestion),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '推荐失败', error: error.message });
  }
});

router.post('/ai-interviewer', async (req, res) => {
  try {
    const {
      questionId,
      answer = '',
      stage = '八股问答',
      role = '候选人',
      companySize = 'large',
      companyType = 'private'
    } = req.body;

    const question = questionId
      ? await SmartInterviewQuestion.findByPk(questionId)
      : await SmartInterviewQuestion.findOne({
        where: {
          role: { [Op.like]: `%${role}%` },
          company_size: companySize,
          company_type: companyType
        },
        order: [['difficulty', 'DESC']]
      });

    if (!question) {
      return res.status(404).json({ success: false, message: '没有匹配到面试题' });
    }

    const answerText = String(answer || '').toLowerCase();
    const keywords = question.scoring_keywords || [];
    const hitKeywords = keywords.filter(keyword => answerText.includes(String(keyword).toLowerCase()));
    const missedKeywords = keywords.filter(keyword => !hitKeywords.includes(keyword));
    const keywordScore = keywords.length ? Math.round((hitKeywords.length / keywords.length) * 80) : 0;
    const lengthScore = Math.min(20, Math.floor(answerText.length / 18));
    const score = Math.min(100, keywordScore + lengthScore);

    const stageTips = {
      '自我介绍': '请用1分钟说明你的技术栈、项目经历和目标岗位匹配点。',
      '八股问答': '请先讲核心概念，再补充原理、场景和风险。',
      '项目深挖': '请结合真实项目说明你的个人贡献、指标和技术取舍。',
      '反问总结': '可以从团队技术栈、培养机制和岗位挑战角度反问。'
    };
    const companyTip = {
      state_owned: '我会更关注稳定性、安全合规、流程规范和长期运维。',
      private: '我会更关注业务结果、交付效率、线上问题复盘和成本意识。',
      foreign: '我会更关注英文沟通、设计权衡、代码质量和可测试性。'
    };

    const feedback = answer
      ? `你的回答当前评分为${score}分，已命中${hitKeywords.length}个关键点。${missedKeywords.length ? `还缺少：${missedKeywords.slice(0, 4).join('、')}。` : '关键点覆盖较完整。'}`
      : `你好，我是本轮AI面试官。${stageTips[stage] || stageTips['八股问答']}`;

    const followUp = missedKeywords.length
      ? `请继续补充“${missedKeywords[0]}”相关内容，并结合一个真实项目或线上场景说明。`
      : '请进一步说明这个方案的边界、风险和你会如何验证效果。';

    res.json({
      success: true,
      interviewer: {
        name: '智面官 Luna',
        mood: score >= 80 ? '认可' : score >= 60 ? '追问' : '提醒',
        speech: `${feedback}${companyTip[question.company_type] || companyTip[companyType] || ''}${followUp}`,
        followUp,
        stage,
      },
      score,
      hitKeywords,
      missedKeywords,
      question: normalizeQuestion(question),
      suggestions: missedKeywords.slice(0, 5).map(keyword => `补充“${keyword}”并给出项目例子`),
    });
  } catch (error) {
    console.error('AI面试官生成失败:', error);
    res.status(500).json({ success: false, message: 'AI面试官生成失败', error: error.message });
  }
});

router.post('/:id/score', require('../middleware/authMiddleware').optionalAuthMiddleware, async (req, res) => {
  try {
    const question = await SmartInterviewQuestion.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: '题目不存在' });
    }

    const answerText = String(req.body.answer || '').toLowerCase();
    const keywords = question.scoring_keywords || [];
    const hitKeywords = keywords.filter(keyword => answerText.includes(String(keyword).toLowerCase()));
    const keywordScore = keywords.length ? Math.round((hitKeywords.length / keywords.length) * 80) : 0;
    const lengthScore = Math.min(20, Math.floor(answerText.length / 18));
    const score = Math.min(100, keywordScore + lengthScore);
    const missedKeywords = keywords.filter(keyword => !hitKeywords.includes(keyword));
    if (req.user?.ID && answerText.trim()) {
      await require('../database').query('INSERT INTO mind_attempt(uid,question_id,score,kind) VALUES(?,?,?,?)',
        { replacements: [req.user.ID, question.id, score, req.body.kind === 'practice' ? 'practice' : 'interview'] });
    }

    res.json({
      success: true,
      score,
      level: score >= 85 ? '优秀' : score >= 70 ? '合格' : score >= 50 ? '待加强' : '需重练',
      hitKeywords,
      missedKeywords,
      reference: question.answer,
      suggestions: missedKeywords.slice(0, 5).map(keyword => `补充“${keyword}”相关说明`),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '评分失败', error: error.message });
  }
});

module.exports = router;
