const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const QuestionDb = sequelize.define('question_db', {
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
  options: {
    type: DataTypes.TEXT,
    allowNull: true,
    // 可以将JSON字符串转换为JavaScript对象
    get() {
      const rawValue = this.getDataValue('options');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('options', JSON.stringify(value));
    }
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
  tableName: 'question_db',
  timestamps: false,
});

module.exports = QuestionDb;