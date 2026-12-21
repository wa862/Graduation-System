const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const QuestionTagMapping = sequelize.define('QuestionTagMapping', {
  question_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
  },
  tag_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
  },
}, {
  tableName: 'question_tag_mapping',
  timestamps: false,
  indexes: [
    {
      name: 'idx_question_id',
      fields: ['question_id'],
      unique: false,
    },
    {
      name: 'idx_tag_id',
      fields: ['tag_id'],
      unique: false,
    },
  ],
});

module.exports = QuestionTagMapping;
