const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const UserErrorQuestions = sequelize.define('user_error_questions', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  question_id: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  user_answer: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  error_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  resolved: {type: DataTypes.BOOLEAN, allowNull:false, defaultValue:false},
  ai_explanation: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'user_error_questions',
  timestamps: false,
  indexes: [
    {
      unique: false,
      fields: ['user_id']
    },
    {
      unique: false,
      fields: ['question_id']
    }
  ]
});

module.exports = UserErrorQuestions;
