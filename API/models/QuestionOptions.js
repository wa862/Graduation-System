const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionOptions = sequelize.define('question_options', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  question_id: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  option_text: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  is_correct: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'question_options',
  timestamps: false,
  indexes: [
    {
      unique: false,
      fields: ['question_id']
    }
  ]
});

module.exports = QuestionOptions;
