<template>
  <section class="interview-lab-page">
    <div class="container">
      <div class="page-heading">
        <div>
          <h1>面试实战舱</h1>
          <p>语音答题、关键词评分与岗位专项训练</p>
        </div>
        <div class="live-badge">
          <span class="pulse"></span>
          实时训练
        </div>
      </div>

      <div class="lab-grid">
        <section class="panel voice-panel">
          <div class="panel-header">
            <div>
              <h2>语音八股评分</h2>
              <p>直接说出答案，系统按关键词和关键点给分。</p>
            </div>
            <i class="fas fa-microphone-alt"></i>
          </div>

          <div class="question-box">
            <span class="tag">{{ currentQuestion.role }}</span>
            <h3>{{ currentQuestion.title }}</h3>
            <p>{{ currentQuestion.prompt }}</p>
          </div>

          <div class="voice-actions">
            <button class="btn btn-primary" @click="toggleListening">
              <i :class="isListening ? 'fas fa-stop' : 'fas fa-microphone'"></i>
              {{ isListening ? '结束录入' : '开始语音输入' }}
            </button>
            <button class="btn btn-outline" @click="nextQuestion">
              <i class="fas fa-random"></i>
              智能抽题
            </button>
            <button class="btn btn-outline" @click="scoreWithSmartApi" :disabled="!currentQuestion.smartId || !answerText.trim()">
              <i class="fas fa-brain"></i>
              后端评分
            </button>
          </div>

          <textarea
            v-model="answerText"
            class="answer-input"
            placeholder="也可以在这里手动输入面试回答，系统会实时计算得分。"
            @input="scoreAnswer"
          ></textarea>

          <div class="score-card">
            <div class="score-ring">
              <strong>{{ score }}</strong>
              <span>分</span>
            </div>
            <div class="score-detail">
              <h4>{{ scoreLevel }}</h4>
              <p>{{ scoreComment }}</p>
            </div>
          </div>

          <div class="keyword-section">
            <h4>关键点命中</h4>
            <div class="keyword-list">
              <span
                v-for="keyword in currentQuestion.keywords"
                :key="keyword"
                class="keyword"
                :class="{ hit: hitKeywords.includes(keyword) }"
              >
                {{ keyword }}
              </span>
            </div>
          </div>
        </section>

        <section class="panel video-panel">
          <div class="panel-header">
            <div>
              <h2>双人联动面试</h2>
              <p>创建房间后可进行面对面模拟，内置计时器与面试流程。</p>
            </div>
            <i class="fas fa-video"></i>
          </div>

          <div class="room-bar">
            <div>
              <span>房间号</span>
              <strong>{{ roomCode }}</strong>
            </div>
            <div class="room-actions">
              <button class="btn btn-outline btn-sm" @click="createRoom">重新生成</button>
              <button class="btn btn-primary btn-sm" @click="startCamera">
                <i class="fas fa-video"></i>
                {{ cameraReady ? '摄像头已开启' : '开启摄像头' }}
              </button>
            </div>
          </div>

          <div class="video-grid">
            <div class="video-tile">
              <video ref="localVideo" autoplay muted playsinline></video>
              <div v-if="!cameraReady" class="camera-placeholder">
                <i class="fas fa-video-slash"></i>
                <span>{{ cameraError || '点击开启摄像头后显示本地画面' }}</span>
              </div>
              <div class="video-label">我</div>
            </div>
            <div class="video-tile remote ai-interviewer-tile" :class="{ speaking: aiSpeaking }">
              <div class="ai-avatar">
                <div class="avatar-face">
                  <span class="eye left"></span>
                  <span class="eye right"></span>
                  <span class="mouth"></span>
                </div>
                <div class="voice-wave">
                  <span v-for="i in 5" :key="i"></span>
                </div>
              </div>
              <div class="video-label">AI面试官 Luna</div>
              <p>{{ aiInterviewerSpeech }}</p>
            </div>
          </div>

          <label><input type="checkbox" v-model="cloud" :disabled="aiLoading"> 云端追问（将题目和回答发送给 OpenAI）</label>
          <p role="status">{{ aiLoading ? '正在分析回答…' : coachMode }}</p>
          <div class="ai-actions">
            <button class="btn btn-primary btn-sm" @click="startAiInterview">
              <i class="fas fa-user-tie"></i>
              开始AI面试
            </button>
            <button class="btn btn-outline btn-sm" @click="submitToAiInterviewer" :disabled="aiLoading || !answerText.trim()">
              <i class="fas fa-comments"></i>
              AI追问点评
            </button>
            <button class="btn btn-outline btn-sm" @click="toggleAiVoice">
              <i :class="aiVoiceEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute'"></i>
              {{ aiVoiceEnabled ? '语音开' : '语音关' }}
            </button>
          </div>

          <div class="dialogue-panel">
            <div v-for="message in aiDialogue" :key="message.id" class="dialogue-item" :class="message.role">
              <strong>{{ message.role === 'ai' ? 'AI面试官' : '候选人' }}</strong>
              <p>{{ message.text }}</p>
            </div>
          </div>

          <details class="review" @toggle="$event.target.open && loadHistory()">
            <summary>我的 AI 面试复盘 · 最近 10 次回答</summary>
            <p role="status">{{ historyStatus }}</p>
            <details v-for="r in reviews" :key="r.id">
              <summary>{{ r.role }} · {{ r.score }} 分 · {{ new Date(r.started).toLocaleString() }}</summary>
              <p>{{ r.question }}</p><p>我的回答「{{ r.answer }}」</p><p>{{ r.feedback }}</p>
            </details>
          </details>
          <div class="timer-card">
            <div>
              <span>本轮计时</span>
              <strong>{{ formattedTime }}</strong>
            </div>
            <div class="timer-actions">
              <button class="icon-btn" @click="toggleTimer" :title="timerRunning ? '暂停计时' : '开始计时'">
                <i :class="timerRunning ? 'fas fa-pause' : 'fas fa-play'"></i>
              </button>
              <button class="icon-btn" @click="resetTimer" title="重置计时">
                <i class="fas fa-redo"></i>
              </button>
            </div>
          </div>

          <div class="flow-list">
            <button
              v-for="step in interviewFlow"
              :key="step"
              class="flow-step"
              :class="{ active: activeStep === step }"
              @click="activeStep = step"
            >
              {{ step }}
            </button>
          </div>
        </section>

        <section class="panel jobs-panel">
          <div class="panel-header">
            <div>
              <h2>岗位推荐</h2>
              <p>展示已入库且在有效期内的岗位</p>
            </div>
            <i class="fas fa-briefcase"></i>
          </div>

          <div class="job-controls">
            <select v-model="targetRole" @change="refreshJobs(); nextQuestion()">
              <option value="前端开发">前端开发</option>
              <option value="Java后端">Java后端</option>
              <option value="测试开发">测试开发</option>
              <option value="数据分析">数据分析</option>
            </select>
            <select v-model="targetCompanySize" @change="nextQuestion">
              <option value="small">小公司</option>
              <option value="medium">中型公司</option>
              <option value="large">大厂/大型公司</option>
            </select>
            <select v-model="targetCompanyType" @change="nextQuestion">
              <option value="state_owned">国企</option>
              <option value="private">私企</option>
              <option value="foreign">外企</option>
            </select>
            <button class="btn btn-primary btn-sm" @click="refreshJobs">
              <i class="fas fa-sync-alt"></i>
              立即刷新
            </button>
          </div>

          <div class="refresh-line">
            <span>最近更新：{{ lastRefreshTime }}</span>
            <span>{{ refreshCountdown }}s 后自动刷新</span>
          </div>

          <div class="job-list">
            <p role="status" v-if="!recommendedJobs.length">{{ jobStatus }}</p>
            <article v-for="job in recommendedJobs" :key="job.id" class="job-card">
              <div class="job-top">
                <div>
                  <h3>{{ job.title }}</h3>
                  <p>{{ job.company }} · {{ job.city }}</p>
                </div>
                <strong>{{ job.source }}</strong>
              </div>
              <div class="match-row" v-if="job.matchScore != null">
                <span>匹配度 {{ job.matchScore }}%</span>
                <div class="match-bar">
                  <div :style="{ width: job.matchScore + '%' }"></div>
                </div>
              </div>
              <a v-if="/^https?:\/\//i.test(job.url)" :href="job.url" target="_blank" rel="noopener noreferrer">查看招聘原文 ↗</a>
            </article>
          </div>
        </section>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'InterviewLabView',
  data() {
    return {
      questions: [
        {
          role: '前端开发',
          title: '请讲一下浏览器事件循环机制',
          prompt: '要求说明宏任务、微任务、渲染时机，并结合 Promise、setTimeout 举例。',
          keywords: ['宏任务', '微任务', 'Promise', 'setTimeout', '渲染', '调用栈']
        },
        {
          role: 'Java后端',
          title: 'HashMap 为什么线程不安全',
          prompt: '要求从数据覆盖、扩容、可见性和并发容器选择角度回答。',
          keywords: ['数组', '链表', '红黑树', '扩容', '并发', 'ConcurrentHashMap']
        },
        {
          role: '数据库',
          title: 'MySQL 索引失效场景有哪些',
          prompt: '要求结合最左前缀、函数计算、隐式转换和范围查询说明。',
          keywords: ['B+树', '最左前缀', '函数', '隐式转换', '范围查询', '覆盖索引']
        }
      ],
      questionIndex: 0,
      answerText: '',
      score: 0,
      hitKeywords: [],
      isListening: false,
      recognition: null,
      roomCode: 'ZX-' + Math.floor(100000 + Math.random() * 900000),
      elapsedSeconds: 0,
      timerRunning: false,
      timerId: null,
      activeStep: '自我介绍',
      interviewFlow: ['自我介绍', '八股问答', '项目深挖', '反问总结'],
      targetRole: '前端开发',
      targetCompanySize: 'large',
      targetCompanyType: 'private',
      recommendedJobs: [],
      jobStatus: '正在加载岗位…',
      reviews: [],
      historyStatus: '',
      lastRefreshTime: '--',
      refreshCountdown: 15,
      refreshTimer: null,
      countdownTimer: null,
      localStream: null,
      cameraReady: false,
      cameraError: '',
      aiLoading: false,
      cloud: false,
      coachMode: '本地规则',
      aiSpeaking: false,
      aiVoiceEnabled: true,
      aiInterviewerSpeech: '你好，我是AI面试官Luna。点击开始AI面试后，我会按岗位和企业类型进行追问。',
      aiDialogue: []
    }
  },
  computed: {
    currentQuestion() {
      return this.questions[this.questionIndex]
    },
    scoreLevel() {
      if (this.score >= 85) return '表达完整'
      if (this.score >= 65) return '基本合格'
      if (this.score >= 40) return '需要补关键点'
      return '建议重新组织答案'
    },
    scoreComment() {
      if (!this.answerText.trim()) return '开始语音输入或手动输入后，系统会按关键点实时评分。'
      if (this.score >= 85) return '关键点覆盖充分，可以继续补充项目场景或源码细节。'
      if (this.score >= 65) return '主干回答成立，建议补充缺失关键词和具体例子。'
      return '命中点偏少，建议先按“定义、原理、场景、总结”的结构回答。'
    },
    formattedTime() {
      const minutes = String(Math.floor(this.elapsedSeconds / 60)).padStart(2, '0')
      const seconds = String(this.elapsedSeconds % 60).padStart(2, '0')
      return `${minutes}:${seconds}`
    }
  },
  mounted() {
    this.prepareSpeechRecognition()
    this.refreshJobs()
    this.nextQuestion()
    this.refreshTimer = setInterval(this.refreshJobs, 15000)
    this.countdownTimer = setInterval(() => {
      this.refreshCountdown = this.refreshCountdown <= 1 ? 15 : this.refreshCountdown - 1
    }, 1000)
  },
  beforeUnmount() {
    if (this.timerId) clearInterval(this.timerId)
    if (this.refreshTimer) clearInterval(this.refreshTimer)
    if (this.countdownTimer) clearInterval(this.countdownTimer)
    if (this.recognition) this.recognition.stop()
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop())
    }
  },
  methods: {
    prepareSpeechRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRecognition) return

      this.recognition = new SpeechRecognition()
      this.recognition.lang = 'zh-CN'
      this.recognition.continuous = true
      this.recognition.interimResults = true
      this.recognition.onresult = (event) => {
        let text = ''
        for (let i = 0; i < event.results.length; i += 1) {
          text += event.results[i][0].transcript
        }
        this.answerText = text
        this.scoreAnswer()
      }
      this.recognition.onend = () => {
        this.isListening = false
      }
    },
    toggleListening() {
      if (!this.recognition) {
        alert('当前浏览器不支持语音识别，可以先使用文本输入演示评分。')
        return
      }
      if (this.isListening) {
        this.recognition.stop()
        this.isListening = false
      } else {
        this.answerText = ''
        this.recognition.start()
        this.isListening = true
      }
    },
    scoreAnswer() {
      const answer = this.answerText.toLowerCase()
      this.hitKeywords = this.currentQuestion.keywords.filter(keyword =>
        answer.includes(keyword.toLowerCase())
      )
      const keywordScore = Math.round((this.hitKeywords.length / this.currentQuestion.keywords.length) * 75)
      const lengthScore = Math.min(25, Math.floor(this.answerText.length / 12))
      this.score = Math.min(100, keywordScore + lengthScore)
    },
    async nextQuestion() {
      try {
        const response = await fetch(
          `http://localhost:3000/api/smart-interview/questions/recommend?role=${encodeURIComponent(this.targetRole)}&companySize=${this.targetCompanySize}&companyType=${this.targetCompanyType}&limit=5`
        )
        const data = await response.json()
        const smartQuestion = data.questions?.[Math.floor(Math.random() * data.questions.length)]
        if (smartQuestion) {
          this.questions = [{
            smartId: smartQuestion.id,
            role: `${smartQuestion.role} · ${this.formatCompanyLabel(smartQuestion.companySize, smartQuestion.companyType)}`,
            title: smartQuestion.question,
            prompt: '请按“定义/原理、场景、风险、优化方案、项目落地”的结构回答。',
            keywords: smartQuestion.scoringKeywords || smartQuestion.keyPoints || []
          }]
          this.questionIndex = 0
          this.answerText = ''
          this.score = 0
          this.hitKeywords = []
          return
        }
      } catch (error) {
        console.warn('智能题库抽题失败，使用本地题库:', error)
      }
      this.questionIndex = (this.questionIndex + 1) % this.questions.length
      this.answerText = ''
      this.score = 0
      this.hitKeywords = []
    },
    async scoreWithSmartApi() {
      if (!this.currentQuestion.smartId || !this.answerText.trim()) return
      try {
        const response = await fetch(`http://localhost:3000/api/smart-interview/questions/${this.currentQuestion.smartId}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') },
          body: JSON.stringify({ answer: this.answerText })
        })
        const data = await response.json()
        if (data.success) {
          this.score = data.score
          this.hitKeywords = data.hitKeywords || []
        }
      } catch (error) {
        console.warn('后端评分失败，保留本地评分:', error)
      }
    },
    async startAiInterview() {
      await this.nextQuestion()
      this.activeStep = '八股问答'
      this.elapsedSeconds = 0
      if (!this.timerRunning) this.toggleTimer()
      const speech = `你好，我是AI面试官Luna。本轮岗位是${this.targetRole}，企业画像是${this.formatCompanyLabel(this.targetCompanySize, this.targetCompanyType)}。请回答：${this.currentQuestion.title}`
      this.aiInterviewerSpeech = speech
      this.pushDialogue('ai', speech)
      this.speakAi(speech)
    },
    async submitToAiInterviewer() {
      if (!this.answerText.trim() || this.aiLoading) return
      const current=this.currentQuestion
      this.aiLoading = true
      this.pushDialogue('candidate', this.answerText)
      try {
        const response = await fetch('http://localhost:3000/api/smart-interview/questions/ai-interviewer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json',Authorization:'Bearer '+localStorage.getItem('token') },
          body: JSON.stringify({
            cloud:this.cloud,
            questionId: this.currentQuestion.smartId,
            answer: this.answerText,
            stage: this.activeStep,
            role: this.targetRole,
            companySize: this.targetCompanySize,
            companyType: this.targetCompanyType
          })
        })
        const data = await response.json()
        if(current!==this.currentQuestion)return
        if(!data.success)throw Error()
        if (data.success) {
          this.loadHistory()
          this.coachMode=data.interviewer.mode
          this.score = data.score
          this.hitKeywords = data.hitKeywords || []
          this.aiInterviewerSpeech = data.interviewer.speech
          this.pushDialogue('ai', data.interviewer.speech)
          this.speakAi(data.interviewer.speech)
        }
      } catch (error) {
        if(current!==this.currentQuestion)return
        this.coachMode='请求失败'
        const fallback = '未能获取点评，请检查网络或切换题目后重试。'
        this.aiInterviewerSpeech = fallback
        this.pushDialogue('ai', fallback)
        this.speakAi(fallback)
      } finally {
        this.aiLoading = false
      }
    },
    pushDialogue(role, text) {
      this.aiDialogue.unshift({
        id: `${Date.now()}-${Math.random()}`,
        role,
        text
      })
      this.aiDialogue = this.aiDialogue.slice(0, 6)
    },
    speakAi(text) {
      if (!this.aiVoiceEnabled || !window.speechSynthesis) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'zh-CN'
      utterance.rate = 1
      utterance.pitch = 1.05
      utterance.onstart = () => {
        this.aiSpeaking = true
      }
      utterance.onend = () => {
        this.aiSpeaking = false
      }
      utterance.onerror = () => {
        this.aiSpeaking = false
      }
      window.speechSynthesis.speak(utterance)
    },
    toggleAiVoice() {
      this.aiVoiceEnabled = !this.aiVoiceEnabled
      if (!this.aiVoiceEnabled && window.speechSynthesis) {
        window.speechSynthesis.cancel()
        this.aiSpeaking = false
      }
    },
    formatCompanyLabel(size, type) {
      const sizeMap = { small: '小公司', medium: '中型公司', large: '大厂/大型公司' }
      const typeMap = { state_owned: '国企', private: '私企', foreign: '外企' }
      return `${sizeMap[size] || size} · ${typeMap[type] || type}`
    },
    createRoom() {
      this.roomCode = 'ZX-' + Math.floor(100000 + Math.random() * 900000)
      this.resetTimer()
    },
    async startCamera() {
      if (this.cameraReady) return
      if (!navigator.mediaDevices?.getUserMedia) return
      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        this.$refs.localVideo.srcObject = this.localStream
        this.cameraReady = true
        this.cameraError = ''
      } catch (error) {
        console.warn('摄像头未授权或不可用:', error)
        this.cameraError = '摄像头未授权或不可用'
      }
    },
    toggleTimer() {
      if (this.timerRunning) {
        clearInterval(this.timerId)
        this.timerRunning = false
        return
      }
      this.timerRunning = true
      this.timerId = setInterval(() => {
        this.elapsedSeconds += 1
      }, 1000)
    },
    resetTimer() {
      if (this.timerId) clearInterval(this.timerId)
      this.timerRunning = false
      this.elapsedSeconds = 0
    },
    async loadHistory() {
      const token = localStorage.getItem('token')
      this.reviews = []
      if (!token) { this.historyStatus = '登录后可保存和查看复盘'; return }
      this.historyStatus = '正在读取…'
      try {
        const res = await fetch('http://localhost:3000/api/smart-interview/questions/history', {
          headers: { Authorization: 'Bearer ' + token }
        })
        if (!res.ok) throw Error()
        const records = await res.json()
        if (token !== localStorage.getItem('token')) return
        this.reviews = records
        this.historyStatus = records.length ? '' : '暂无记录，向 AI 面试官提交回答后可在这里查看。'
      } catch { this.historyStatus = '读取失败，请检查登录状态并重试。' }
    },
    async refreshJobs() {
      const role = this.targetRole
      try {
        const res = await fetch('http://localhost:3000/api/smart-interview/questions/jobs?role=' + encodeURIComponent(role), {
          headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }
        })
        if (!res.ok) throw Error()
        const list = await res.json()
        if (role !== this.targetRole) return
        this.recommendedJobs = list
        this.jobStatus = '当前方向暂无有效岗位。'
        this.lastRefreshTime = new Date().toLocaleTimeString('zh-CN')
      } catch {
        if (role !== this.targetRole) return
        this.recommendedJobs = []
        this.jobStatus = '岗位加载失败，请稍后刷新。'
      }
      this.refreshCountdown = 15
    }
  }
}
</script>

<style scoped>
.review { padding: 14px; background: #f5f8ff; border-radius: 12px; max-height: 320px; overflow:auto; overflow-wrap:anywhere }
.review summary { cursor:pointer; color:#244982; padding:6px 0 }
.review p { line-height:1.7; white-space:pre-wrap }
.interview-lab-page {
  min-height: calc(100vh - 80px);
  padding: 48px 0 70px;
  background:
    linear-gradient(180deg, rgba(17, 24, 39, 0.04), transparent 340px),
    var(--background-color);
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
  padding: 24px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: var(--shadow-sm);
}

.page-heading h1 {
  margin-bottom: 8px;
  color: var(--secondary-color);
  font-size: 34px;
}

.page-heading p {
  color: var(--text-light);
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 8px;
  background: white;
  color: var(--primary-color);
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

.pulse {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--success-color);
  box-shadow: 0 0 0 6px rgba(46, 204, 113, 0.15);
}

.lab-grid {
  display: grid;
  grid-template-columns: minmax(320px, 0.95fr) minmax(460px, 1.05fr);
  gap: 20px;
  align-items: start;
}

.jobs-panel {
  grid-column: 1 / -1;
}

.panel {
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
}

.video-panel {
  background: #111827;
  color: white;
  border-color: rgba(255, 255, 255, 0.08);
}

.video-panel .panel-header h2,
.video-panel .room-bar strong,
.video-panel .timer-card strong {
  color: white;
}

.video-panel .panel-header p,
.video-panel .room-bar span,
.video-panel .timer-card span {
  color: #cbd5e1;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.panel-header h2 {
  margin-bottom: 6px;
  color: var(--secondary-color);
  font-size: 20px;
}

.panel-header p {
  color: var(--text-light);
  font-size: 14px;
}

.panel-header > i {
  color: var(--primary-color);
  font-size: 24px;
}

.question-box {
  padding: 16px;
  border: 1px solid #dfeee2;
  border-radius: 8px;
  background: #f8fafc;
}

.tag {
  display: inline-block;
  margin-bottom: 10px;
  padding: 4px 9px;
  border-radius: 4px;
  background: var(--primary-color);
  color: white;
  font-size: 12px;
}

.question-box h3 {
  margin-bottom: 8px;
  color: var(--secondary-color);
  font-size: 17px;
}

.question-box p,
.score-detail p {
  color: var(--text-light);
  line-height: 1.6;
}

.voice-actions,
.job-controls,
.timer-actions,
.room-actions,
.flow-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.voice-actions {
  margin: 16px 0;
}

.answer-input {
  width: 100%;
  min-height: 132px;
  padding: 13px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  resize: vertical;
  outline: none;
  line-height: 1.6;
}

.answer-input:focus,
.job-controls select:focus {
  border-color: var(--primary-color);
}

.score-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0;
  padding: 14px;
  border-radius: 10px;
  background: #f8fafc;
}

.score-ring {
  width: 76px;
  height: 76px;
  border: 7px solid var(--primary-color);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.score-ring strong {
  color: var(--secondary-color);
  font-size: 24px;
}

.score-ring span {
  color: var(--text-light);
  font-size: 12px;
}

.score-detail h4,
.keyword-section h4 {
  margin-bottom: 6px;
  color: var(--secondary-color);
}

.keyword-list,
.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.keyword,
.skill-tags span {
  padding: 5px 9px;
  border-radius: 4px;
  background: #eef2f7;
  color: var(--text-light);
  font-size: 12px;
}

.keyword.hit {
  background: #e8f5e9;
  color: var(--primary-color);
  font-weight: 600;
}

.room-bar,
.timer-card,
.job-top,
.refresh-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.room-bar,
.timer-card {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
}

.room-bar span,
.timer-card span {
  display: block;
  color: var(--text-light);
  font-size: 12px;
}

.room-bar strong,
.timer-card strong {
  color: var(--secondary-color);
  font-size: 24px;
}

.video-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.video-tile {
  position: relative;
  min-height: 245px;
  border-radius: 10px;
  overflow: hidden;
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.camera-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px;
  color: #d1d5db;
  text-align: center;
}

.camera-placeholder i {
  font-size: 34px;
}

.video-tile video {
  width: 100%;
  height: 100%;
  min-height: 245px;
  object-fit: cover;
}

.video-tile.remote {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 18px;
  color: #d1d5db;
  text-align: center;
}

.ai-interviewer-tile {
  gap: 14px;
}

.ai-avatar {
  position: relative;
  width: 118px;
  height: 118px;
  margin-bottom: 8px;
  border-radius: 50%;
  background: linear-gradient(145deg, #0f9f8f, #2563eb);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 18px 36px rgba(15, 159, 143, 0.32);
}

.avatar-face {
  width: 82px;
  height: 82px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  position: relative;
}

.eye {
  position: absolute;
  top: 28px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #111827;
  animation: blink 4s infinite;
}

.eye.left {
  left: 23px;
}

.eye.right {
  right: 23px;
}

.mouth {
  position: absolute;
  left: 50%;
  bottom: 22px;
  width: 28px;
  height: 8px;
  border-radius: 0 0 20px 20px;
  background: #0f9f8f;
  transform: translateX(-50%);
}

.speaking .mouth {
  animation: talking 0.42s infinite alternate;
}

.voice-wave {
  position: absolute;
  left: 50%;
  bottom: -18px;
  display: flex;
  gap: 4px;
  transform: translateX(-50%);
}

.voice-wave span {
  width: 4px;
  height: 10px;
  border-radius: 999px;
  background: #5eead4;
  opacity: 0.45;
}

.speaking .voice-wave span {
  animation: wave 0.8s infinite ease-in-out;
}

.voice-wave span:nth-child(2) { animation-delay: 0.1s; }
.voice-wave span:nth-child(3) { animation-delay: 0.2s; }
.voice-wave span:nth-child(4) { animation-delay: 0.3s; }
.voice-wave span:nth-child(5) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 94%, 100% { transform: scaleY(1); }
  96% { transform: scaleY(0.15); }
}

@keyframes talking {
  from { height: 6px; width: 24px; }
  to { height: 16px; width: 18px; border-radius: 50%; }
}

@keyframes wave {
  0%, 100% { height: 8px; opacity: 0.4; }
  50% { height: 24px; opacity: 1; }
}

.remote-avatar {
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  border-radius: 50%;
  background: #374151;
}

.ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 16px;
}

.dialogue-panel {
  max-height: 210px;
  overflow-y: auto;
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
}

.dialogue-item {
  padding: 10px 12px;
  border-radius: 10px;
  text-align: left;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dialogue-item.ai {
  background: rgba(15, 159, 143, 0.14);
}

.dialogue-item.candidate {
  background: rgba(255, 255, 255, 0.08);
}

.dialogue-item strong {
  display: block;
  margin-bottom: 4px;
  color: #f8fafc;
  font-size: 13px;
}

.dialogue-item p {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.55;
  font-size: 13px;
}

.remote-avatar i {
  font-size: 34px;
}

.video-label {
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.55);
  color: white;
  font-size: 12px;
}

.remote .video-label {
  position: static;
  margin-bottom: 8px;
  background: transparent;
}

.icon-btn {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 6px;
  background: var(--primary-color);
  color: white;
  cursor: pointer;
}

.flow-step {
  flex: 1;
  min-width: 96px;
  padding: 10px;
  border: 1px solid var(--border-color);
  border-color: rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: #e5e7eb;
  cursor: pointer;
}

.flow-step.active {
  border-color: var(--primary-color);
  background: var(--primary-color);
  color: white;
  font-weight: 600;
}

.job-controls {
  display: grid;
  grid-template-columns: repeat(4, minmax(140px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.job-controls select {
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: white;
}

.refresh-line {
  margin-bottom: 14px;
  color: var(--text-light);
  font-size: 12px;
}

.job-list {
  display: grid;
  gap: 12px;
}

.job-card {
  padding: 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: #fbfdff;
  transition: var(--transition);
}

.job-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.job-top h3 {
  margin-bottom: 4px;
  color: var(--secondary-color);
  font-size: 16px;
}

.job-top p {
  color: var(--text-light);
  font-size: 13px;
}

.job-top strong {
  color: var(--error-color);
  white-space: nowrap;
}

.match-row {
  margin: 12px 0;
  color: var(--text-light);
  font-size: 13px;
}

.match-bar {
  height: 7px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 4px;
  background: #edf2f7;
}

.match-bar div {
  height: 100%;
  border-radius: 4px;
  background: var(--primary-color);
}

@media (max-width: 1100px) {
  .lab-grid {
    grid-template-columns: 1fr;
  }

  .jobs-panel {
    grid-column: auto;
  }

  .job-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .page-heading,
  .video-grid,
  .room-bar,
  .timer-card,
  .job-top,
  .refresh-line {
    flex-direction: column;
    align-items: stretch;
  }

  .page-heading h1 {
    font-size: 28px;
  }

  .job-controls {
    grid-template-columns: 1fr;
  }
}
</style>
