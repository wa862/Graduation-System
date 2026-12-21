// 向数据库添加测试题目数据的脚本
const sequelize = require('./database');
const { QuestionDb } = require('./models');

// 测试题目数据
const testQuestions = [
  {
    question_type: 'database',
    question_content: '什么是数据库索引？索引的作用是什么？',
    answer: '索引是数据库中一种特殊的数据结构，用于快速查询数据。它的作用是提高查询效率，减少数据库的IO操作。',
    options: [
      { id: 'A', content: '索引是数据库中的一种表结构' },
      { id: 'B', content: '索引用于提高查询效率' },
      { id: 'C', content: '索引会增加数据存储空间' },
      { id: 'D', content: '索引对所有查询都有效' }
    ],
    chapter: '数据库基础'
  },
  {
    question_type: 'database',
    question_content: '关系型数据库和非关系型数据库的主要区别是什么？',
    answer: '关系型数据库使用表格结构存储数据，支持SQL查询和事务；非关系型数据库使用键值对、文档、列族等方式存储数据，通常不支持复杂的事务和关系查询。',
    options: [
      { id: 'A', content: '关系型数据库使用表格结构' },
      { id: 'B', content: '非关系型数据库都不支持事务' },
      { id: 'C', content: '关系型数据库更适合存储结构化数据' },
      { id: 'D', content: '非关系型数据库更适合高并发场景' }
    ],
    chapter: '数据库基础'
  },
  {
    question_type: 'database',
    question_content: 'SQL中的JOIN操作有哪些类型？',
    answer: 'INNER JOIN（内连接）、LEFT JOIN（左连接）、RIGHT JOIN（右连接）、FULL JOIN（全连接）、CROSS JOIN（交叉连接）。',
    options: [
      { id: 'A', content: 'INNER JOIN' },
      { id: 'B', content: 'LEFT JOIN' },
      { id: 'C', content: 'RIGHT JOIN' },
      { id: 'D', content: 'FULL JOIN' }
    ],
    chapter: 'SQL基础'
  },
  {
    question_type: 'database',
    question_content: '什么是事务？事务的ACID特性是什么？',
    answer: '事务是一个不可分割的工作单位，包含一系列操作。ACID特性包括：原子性（Atomicity）、一致性（Consistency）、隔离性（Isolation）、持久性（Durability）。',
    options: [
      { id: 'A', content: '原子性确保事务要么全部完成，要么全部不完成' },
      { id: 'B', content: '一致性确保事务执行前后数据保持一致' },
      { id: 'C', content: '隔离性确保多个事务并发执行时互不影响' },
      { id: 'D', content: '持久性确保事务一旦提交，结果将永久保存' }
    ],
    chapter: '数据库事务'
  },
  {
    question_type: 'database',
    question_content: '数据库优化的常用方法有哪些？',
    answer: '创建索引、优化SQL语句、合理设计数据库结构、使用分区表、增加缓存层、读写分离、数据库分片等。',
    options: [
      { id: 'A', content: '创建适当的索引' },
      { id: 'B', content: '优化SQL查询语句' },
      { id: 'C', content: '增加数据库服务器内存' },
      { id: 'D', content: '使用ORM框架' }
    ],
    chapter: '数据库优化'
  },
  {
    question_type: 'os',
    question_content: '操作系统的主要功能是什么？',
    answer: '操作系统的主要功能包括：处理器管理、内存管理、文件管理、设备管理和用户接口管理。',
    options: [
      { id: 'A', content: '处理器管理' },
      { id: 'B', content: '内存管理' },
      { id: 'C', content: '文件管理' },
      { id: 'D', content: '以上都是' }
    ],
    chapter: '操作系统基础'
  },
  {
    question_type: 'os',
    question_content: '进程和线程的区别是什么？',
    answer: '进程是资源分配的基本单位，线程是CPU调度的基本单位。一个进程可以包含多个线程，线程共享进程的资源（如内存空间），但每个线程有自己的程序计数器、寄存器集合和栈空间。',
    options: [
      { id: 'A', content: '进程是资源分配的基本单位' },
      { id: 'B', content: '线程是CPU调度的基本单位' },
      { id: 'C', content: '一个进程可以包含多个线程' },
      { id: 'D', content: '线程之间不共享内存空间' }
    ],
    chapter: '进程管理'
  }
];

// 添加测试数据的函数
async function addTestQuestions() {
  try {
    console.log('开始添加测试题目数据...');
    
    // 检查是否已有数据
    const existingQuestions = await QuestionDb.findAll();
    if (existingQuestions.length > 0) {
      console.log(`数据库中已有 ${existingQuestions.length} 道题目，跳过添加。`);
      return;
    }
    
    // 批量添加题目
    const result = await QuestionDb.bulkCreate(testQuestions);
    console.log(`成功添加 ${result.length} 道测试题目！`);
    
  } catch (error) {
    console.error('添加测试题目失败:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
    console.log('数据库连接已关闭');
  }
}

// 执行添加操作
addTestQuestions();