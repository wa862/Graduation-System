// types/index.js - 类型定义文件

// 题目类型
export const QuestionTypes = {
  SINGLE_CHOICE: 'single_choice',
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  FILL_BLANK: 'fill_blank',
  SHORT_ANSWER: 'short_answer',
  CODE: 'code',
  JAVASCRIPT: 'javascript',
  VUE: 'vue',
  REACT: 'react'
};

// 难度等级
export const DifficultyLevels = {
  EASY: 1,
  MEDIUM: 2,
  HARD: 3,
  EXPERT: 4,
  MASTER: 5
};

// 题型分类
export const QuestionCategories = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'css', label: 'CSS/HTML' },
  { value: 'algorithm', label: '算法' },
  { value: 'database', label: '数据库' },
  { value: 'network', label: '网络' },
  { value: 'engineering', label: '软件工程' }
];

// 用户错题记录类型
export class ErrorRecord {
  constructor({
    id = '',
    questionId = '',
    question = null,
    errorReason = '',
    note = '',
    addTime = new Date().toISOString(),
    lastReviewTime = null,
    reviewCount = 0,
    isResolved = false
  } = {}) {
    this.id = id;
    this.questionId = questionId;
    this.question = question;
    this.errorReason = errorReason;
    this.note = note;
    this.addTime = addTime;
    this.lastReviewTime = lastReviewTime;
    this.reviewCount = reviewCount;
    this.isResolved = isResolved;
  }
}

// 题目类型
export class Question {
  constructor({
    id = '',
    content = '',
    type = QuestionTypes.SINGLE_CHOICE,
    category = 'javascript',
    difficulty = DifficultyLevels.MEDIUM,
    options = [],
    correctAnswer = null,
    explanation = '',
    analysis = '',
    tags = [],
    creator = '',
    createTime = new Date().toISOString(),
    updateTime = new Date().toISOString(),
    usageCount = 0,
    correctRate = 0
  } = {}) {
    this.id = id;
    this.content = content;
    this.type = type;
    this.category = category;
    this.difficulty = difficulty;
    this.options = options;
    this.correctAnswer = correctAnswer;
    this.explanation = explanation;
    this.analysis = analysis;
    this.tags = tags;
    this.creator = creator;
    this.createTime = createTime;
    this.updateTime = updateTime;
    this.usageCount = usageCount;
    this.correctRate = correctRate;
  }
}

// 分页参数类型
export class PaginationParams {
  constructor({
    page = 1,
    pageSize = 10,
    total = 0
  } = {}) {
    this.page = page;
    this.pageSize = pageSize;
    this.total = total;
  }
}

// 响应格式类型
export class ApiResponse {
  constructor({
    code = 200,
    message = 'success',
    data = null
  } = {}) {
    this.code = code;
    this.message = message;
    this.data = data;
  }
}
