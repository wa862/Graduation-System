const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionOSNew = sequelize.define('questions_os', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  question_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  question_content: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  answer: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  chapter: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  created_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'questions-os',
  timestamps: false,
});

module.exports = QuestionOSNew;
