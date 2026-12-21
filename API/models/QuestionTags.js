const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionTags = sequelize.define('question_tags', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'question_tags',
  timestamps: false,
});

module.exports = QuestionTags;
