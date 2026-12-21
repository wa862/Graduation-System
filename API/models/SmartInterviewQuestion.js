const sequelize = require('../database');
const { DataTypes } = require('sequelize');

const SmartInterviewQuestion = sequelize.define('smart_interview_questions', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  module: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING(80),
    allowNull: false,
  },
  company_size: {
    type: DataTypes.ENUM('small', 'medium', 'large'),
    allowNull: true,
  },
  company_type: {
    type: DataTypes.ENUM('state_owned', 'private', 'foreign'),
    allowNull: true,
  },
  difficulty: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  key_points: {
    type: DataTypes.TEXT,
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('key_points');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('key_points', JSON.stringify(value || []));
    }
  },
  scoring_keywords: {
    type: DataTypes.TEXT,
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('scoring_keywords');
      return rawValue ? JSON.parse(rawValue) : [];
    },
    set(value) {
      this.setDataValue('scoring_keywords', JSON.stringify(value || []));
    }
  },
  source_name: {
    type: DataTypes.STRING(120),
    allowNull: true,
  },
  source_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  source_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  trend_year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2026,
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
  tableName: 'smart_interview_questions',
  timestamps: false,
  indexes: [
    { fields: ['module'] },
    { fields: ['role'] },
    { fields: ['company_size'] },
    { fields: ['company_type'] },
    { fields: ['trend_year'] },
  ]
});

module.exports = SmartInterviewQuestion;
