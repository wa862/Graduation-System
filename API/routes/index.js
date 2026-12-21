const express = require('express');
const router = express.Router();

// 导入各个模块的路由
const algorithmQuestionsRouter = require('./algorithm-questions');
const databaseQuestionsRouter = require('./database-questions');
const javaQuestionsRouter = require('./java-questions');
const questionDbRouter = require('./question-db');
const questionOSRouter = require('./question-os');
const interviewQuestionsRouter = require('./interview-questions');
const questionCategoriesRouter = require('./question-categories');
const questionTagsRouter = require('./question-tags');
const questionOptionsRouter = require('./question-options');
const questionOSNewRouter = require('./question-os-new');
const userErrorQuestionsRouter = require('./user-error-questions');
const adminErrorRecordsRouter = require('./admin/error-records');
const usersRouter = require('./users');
const smartInterviewQuestionsRouter = require('./smart-interview-questions');

console.log('routes/index.js 被加载');
console.log('所有路由模块导入完成');

// 注册路由
router.use('/api/algorithm-questions', algorithmQuestionsRouter);
router.use('/api/database-questions', databaseQuestionsRouter);
router.use('/api/java-questions', javaQuestionsRouter);
router.use('/api/question-db', questionDbRouter);
router.use('/api/question-os', questionOSRouter);
router.use('/api/interview/questions', interviewQuestionsRouter);
router.use('/api/question-categories', questionCategoriesRouter);
router.use('/api/question-tags', questionTagsRouter);
router.use('/api/question-options', questionOptionsRouter);
router.use('/api/question-os-new', questionOSNewRouter);
router.use('/api/user-error-questions', userErrorQuestionsRouter);
router.use('/api/admin/error-records', adminErrorRecordsRouter);
router.use('/api/users', usersRouter);
router.use('/api/mind', require('./mind'));
router.use('/api/smart-interview/questions', smartInterviewQuestionsRouter);

// 健康检查路由
router.get('/health', (req, res) => {
  console.log('接收到健康检查请求');
  res.json({ status: 'ok', message: 'API服务器运行正常' });
});

module.exports = router;
