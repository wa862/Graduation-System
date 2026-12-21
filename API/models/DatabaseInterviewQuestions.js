const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const DatabaseInterviewQuestions = sequelize.define('database_interview_questions', {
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
  key_points: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'database_interview_questions',
  timestamps: false,
});

module.exports = DatabaseInterviewQuestions;