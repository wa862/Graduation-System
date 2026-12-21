const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionCategories = sequelize.define('question_categories', {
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
  tableName: 'question_categories',
  timestamps: false,
});

module.exports = QuestionCategories;
