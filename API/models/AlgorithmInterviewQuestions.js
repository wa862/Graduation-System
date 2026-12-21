const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const AlgorithmInterviewQuestions = sequelize.define('algorithm_interview_questions', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  star_level: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  question_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  question_content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  answer_content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  leetcode_link: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  created_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updated_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'algorithm_interview_questions',
  timestamps: false,
});

module.exports = AlgorithmInterviewQuestions;