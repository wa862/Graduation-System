const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionOS = sequelize.define('question_os', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  question_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  question_content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  answer: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  chapter: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  created_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'questions-os',
  timestamps: false,
});

module.exports = QuestionOS;