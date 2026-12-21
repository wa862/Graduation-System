<template>
  <section class="about-page py-8">
    <div class="container">
      <div class="about-banner">
        <h1>关于智面未来</h1>
        <p>致力于提供面向就业的技术面试训练与八股知识库</p>
      </div>
      
      <div class="about-content">
        <div class="about-intro">
          <h2>我们的使命</h2>
          <p>智面未来是一个专注于就业面试准备的平台，旨在帮助求职者围绕岗位要求系统整理技术八股、项目复盘、场景追问和薄弱知识点。</p>
          <p>平台聚焦真实招聘流程中的笔试、技术一面、技术二面和项目深挖，帮助用户形成可表达、可复盘、可持续提升的面试能力。</p>
        </div>
        
        <div class="about-features">
          <h2>我们的特色</h2>
          <div class="features-grid">
            <div class="feature-card">
              <div class="feature-icon">
                <i class="fas fa-laptop-code"></i>
              </div>
              <h3>岗位导向</h3>
              <p>根据前端、后端、数据库等岗位组织高频面试知识图谱</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">
                <i class="fas fa-chalkboard-teacher"></i>
              </div>
              <h3>高频八股</h3>
              <p>沉淀概念题、原理题、场景题和连环追问回答要点</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">
                <i class="fas fa-code-branch"></i>
              </div>
              <h3>冲刺路径</h3>
              <p>按准备周期安排每日复习重点，降低临近面试的混乱感</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">
                <i class="fas fa-users"></i>
              </div>
              <h3>面试复盘</h3>
              <p>记录错题、薄弱点和项目追问，持续优化个人回答素材</p>
            </div>
          </div>
        </div>
        
        <div class="about-stats">
          <h2>平台数据</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-number">{{ stats.courses }}</div>
              <div class="stat-label">面试路径</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.questions }}</div>
              <div class="stat-label">八股题</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.students }}</div>
              <div class="stat-label">备考用户</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ stats.resources }}</div>
              <div class="stat-label">面试资料</div>
            </div>
          </div>
        </div>
        
        <div class="about-contact">
          <h2>联系我们</h2>
          <div class="contact-form">
            <div class="form-group">
              <label for="name">姓名</label>
              <input type="text" id="name" v-model="contactForm.name" placeholder="请输入您的姓名">
            </div>
            <div class="form-group">
              <label for="email">邮箱</label>
              <input type="email" id="email" v-model="contactForm.email" placeholder="请输入您的邮箱">
            </div>
            <div class="form-group">
              <label for="message">留言</label>
              <textarea id="message" v-model="contactForm.message" placeholder="请输入您的留言" rows="4"></textarea>
            </div>
            <button class="btn btn-primary">发送留言</button>
          </div>
          <div class="contact-info">
            <div class="info-item">
              <div class="info-icon">
                <i class="fas fa-envelope"></i>
              </div>
              <div class="info-content">
                <h3>邮箱</h3>
                <p>contact@zhixuegongfang.com</p>
              </div>
            </div>
            <div class="info-item">
              <div class="info-icon">
                <i class="fas fa-phone"></i>
              </div>
              <div class="info-content">
                <h3>电话</h3>
                <p>400-123-4567</p>
              </div>
            </div>
            <div class="info-item">
              <div class="info-icon">
                <i class="fas fa-map-marker-alt"></i>
              </div>
              <div class="info-content">
                <h3>地址</h3>
                <p>北京市海淀区中关村科技园区</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'AboutView',
  data() {
    return {
      stats: {
        courses: 50,
        questions: 2000,
        students: 10000,
        resources: 100
      },
      contactForm: {
        name: '',
        email: '',
        message: ''
      }
    }
  },
  methods: {
    sendMessage() {
      // 这里可以添加表单提交逻辑
      alert('留言发送成功，我们会尽快回复您！')
      this.contactForm = {
        name: '',
        email: '',
        message: ''
      }
    }
  }
}
</script>

<style scoped>
.about-page {
  background-color: var(--background-color);
}

.about-banner {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border-radius: var(--border-radius-lg);
  margin-bottom: 40px;
}

.about-banner h1 {
  font-size: 36px;
  margin-bottom: 15px;
}

.about-banner p {
  font-size: 18px;
  opacity: 0.9;
}

.about-content {
  display: grid;
  gap: 60px;
}

.about-intro h2,
.about-features h2,
.about-stats h2,
.about-contact h2 {
  margin-bottom: 20px;
  color: var(--secondary-color);
  position: relative;
  padding-bottom: 10px;
}

.about-intro h2::after,
.about-features h2::after,
.about-stats h2::after,
.about-contact h2::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background-color: var(--primary-color);
}

.about-intro p {
  margin-bottom: 15px;
  color: var(--text-light);
  line-height: 1.6;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.feature-card {
  background-color: white;
  padding: 30px;
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background-color: var(--primary-color-light);
  color: var(--primary-color);
  border-radius: 50%;
  margin-bottom: 20px;
}

.feature-icon i {
  font-size: 32px;
}

.feature-card h3 {
  margin-bottom: 15px;
  color: var(--secondary-color);
}

.feature-card p {
  color: var(--text-light);
  font-size: 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 30px;
  text-align: center;
}

.stat-item {
  background-color: white;
  padding: 30px 20px;
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
}

.stat-number {
  font-size: 36px;
  font-weight: bold;
  color: var(--primary-color);
  margin-bottom: 10px;
}

.stat-label {
  color: var(--text-light);
  font-size: 14px;
}

.about-contact {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}

.contact-form {
  background-color: white;
  padding: 30px;
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--secondary-color);
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  font-size: 14px;
  outline: none;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: var(--primary-color);
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 20px;
  background-color: white;
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
}

.info-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background-color: var(--primary-color-light);
  color: var(--primary-color);
  border-radius: 50%;
  flex-shrink: 0;
}

.info-icon i {
  font-size: 20px;
}

.info-content h3 {
  margin-bottom: 5px;
  color: var(--secondary-color);
}

.info-content p {
  color: var(--text-light);
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .about-banner {
    padding: 40px 20px;
  }
  
  .about-banner h1 {
    font-size: 28px;
  }
  
  .about-banner p {
    font-size: 16px;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .about-contact {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .feature-card,
  .stat-item,
  .contact-form,
  .info-item {
    padding: 20px;
  }
}
</style>
