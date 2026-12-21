const express = require('express');
const router = express.Router();
const { UserErrorQuestions } = require('../models');
router.use(require('../middleware/authMiddleware').authMiddleware);
router.use((req,res,next)=>{
  const uid=String(req.user.ID);
  if (!req.user.ID || (req.body?.user_id != null && String(req.body.user_id)!==uid)) return res.sendStatus(403);
  if(req.method==='POST') req.body.user_id=uid;
  next();
});
router.param('userId',(req,res,next,id)=>String(req.user.ID)===id?next():res.sendStatus(403));
router.param('id',async(req,res,next,id)=>{
  try {
    const own=await UserErrorQuestions.findOne({where:{id,user_id:String(req.user.ID)}});
    if(!own)return res.sendStatus(404);
    next();
  }catch(e){next(e)}
});

// 获取用户的所有错误问题记录
router.get('/user/:userId', async (req, res) => {
  try {
    const records = await UserErrorQuestions.findAll({
      where: {
        user_id: req.params.userId
      },
      order: [['error_time', 'DESC']]
    });
    const ids=records.map(r=>r.question_id);
    const questions=ids.length?await require('../database').query(
      'SELECT q.id,q.content,q.explanation,c.name FROM questions q LEFT JOIN question_categories c ON c.id=q.category_id WHERE q.id IN (:ids)',
      {type:'SELECT',replacements:{ids}}):[];
    const byId=new Map(questions.map(q=>[q.id,q]));
    if(ids.length){
      const options=await require('../database').query('SELECT question_id,option_text,is_correct FROM question_options WHERE question_id IN (:ids) ORDER BY id',{type:'SELECT',replacements:{ids}});
      for(const option of options){
        const q=byId.get(option.question_id);
        if(q)(q.options ||= []).push(option);
      }
    }
    res.json(records.map(r=>({...r.toJSON(),question:byId.get(r.question_id)})));
  } catch (error) {
    console.error('获取用户错误问题记录失败:', error);
    res.status(500).json({ message: '获取用户错误问题记录失败', error });
  }
});

// 根据ID获取单个错误记录
router.get('/:id', async (req, res) => {
  try {
    const record = await UserErrorQuestions.findByPk(req.params.id);
    if (!record) {
      return res.status(404).json({ message: '错误记录不存在' });
    }
    res.json(record);
  } catch (error) {
    console.error('获取错误记录失败:', error);
    res.status(500).json({ message: '获取错误记录失败', error });
  }
});

// 检查用户是否已经错误回答过某个问题
router.get('/check/:userId/:questionId', async (req, res) => {
  try {
    const { userId, questionId } = req.params;
    const record = await UserErrorQuestions.findOne({
      where: {
        user_id: userId,
        question_id: questionId
      }
    });
    res.json({
      exists: !!record,
      record: record || null
    });
  } catch (error) {
    console.error('检查错误记录失败:', error);
    res.status(500).json({ message: '检查错误记录失败', error });
  }
});

// 添加新的用户错误记录
router.post('/', async (req, res) => {
  try {
    const { user_id, question_id, user_answer, ai_explanation } = req.body;
    const newRecord = await UserErrorQuestions.create({
      user_id,
      question_id,
      user_answer,
      ai_explanation,
      error_time: new Date()
    });
    res.status(201).json(newRecord);
  } catch (error) {
    console.error('添加用户错误记录失败:', error);
    res.status(500).json({ message: '添加用户错误记录失败', error });
  }
});

// 更新AI解释
router.put('/:id/explanation', async (req, res) => {
  try {
    const { ai_explanation } = req.body;
    const record = await UserErrorQuestions.findByPk(req.params.id);
    
    if (!record) {
      return res.status(404).json({ message: '错误记录不存在' });
    }
    
    const updates={};
    if(typeof ai_explanation==='string')updates.ai_explanation=ai_explanation;
    if(typeof req.body.user_answer==='string'&&req.body.user_answer.trim())updates.user_answer=req.body.user_answer;
    if(typeof req.body.resolved==='boolean')updates.resolved=req.body.resolved;
    await record.update(updates);
    res.json(record);
  } catch (error) {
    console.error('更新AI解释失败:', error);
    res.status(500).json({ message: '更新AI解释失败', error });
  }
});

// 删除用户的某个错误记录
router.delete('/:id', async (req, res) => {
  try {
    const record = await UserErrorQuestions.findByPk(req.params.id);
    
    if (!record) {
      return res.status(404).json({ message: '错误记录不存在' });
    }
    
    await record.destroy();
    res.json({ message: '错误记录删除成功' });
  } catch (error) {
    console.error('删除错误记录失败:', error);
    res.status(500).json({ message: '删除错误记录失败', error });
  }
});

// 清空用户的所有错误记录
router.delete('/user/:userId', async (req, res) => {
  try {
    await UserErrorQuestions.destroy({
      where: {
        user_id: req.params.userId
      }
    });
    res.json({ message: '用户错误记录清空成功' });
  } catch (error) {
    console.error('清空用户错误记录失败:', error);
    res.status(500).json({ message: '清空用户错误记录失败', error });
  }
});

module.exports = router;
