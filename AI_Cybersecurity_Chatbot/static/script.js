/* Frontend logic: sidebar routing, chatbot, tips, theme, and quiz */

const els = (selector) => document.querySelector(selector);
const elList = (selector) => Array.from(document.querySelectorAll(selector));

let awarenessScore = 0;

function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

function setActivePage(targetId){
  elList('.nav-link').forEach(btn => btn.classList.toggle('active', btn.dataset.target === targetId));
  elList('.page').forEach(p => p.classList.toggle('active', p.id === targetId));
}

function scrollChatToBottom(){
  const chatWindow = els('#chatWindow');
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function createMessage(role, {text = '', tips = [], botName='CyberSafe AI'} = {}){
  const wrapper = document.createElement('div');
  wrapper.className = `chat-message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = role === 'user' ? '🙂' : '🤖';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  if(role === 'bot'){
    const name = document.createElement('div');
    name.className = 'bot-name';
    name.textContent = botName;
    bubble.appendChild(name);
  }

  const textDiv = document.createElement('div');
  textDiv.className = 'text';

  if(tips && tips.length){
    // Typing-safe: text then tips pills
    textDiv.textContent = text;
  } else {
    textDiv.textContent = text;
  }

  bubble.appendChild(textDiv);

  if(tips && tips.length){
    const tipList = document.createElement('div');
    tipList.className = 'tip-list';
    tips.forEach(t => {
      const pill = document.createElement('div');
      pill.className = 'tip-pill';
      pill.textContent = t;
      tipList.appendChild(pill);
    });
    bubble.appendChild(tipList);
  }

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  return wrapper;
}

function showTyping(show){
  const indicator = els('#typingIndicator');
  if(!indicator) return;
  indicator.classList.toggle('show', !!show);
}

function computeScoreFromIntent(intent){
  // Lightweight rule: more specific intents increase score.
  const map = {
    phishing: 8,
    password_security: 10,
    social_engineering: 9,
    malware_ransomware: 9,
    safe_browsing: 7,
    otp_scams: 10,
    email_security: 8,
    cyberbullying: 6,
    privacy_protection: 7,
    fake_website_detection: 8,
    public_wifi_risks: 8,
    digital_footprint: 6,
    greetings: 2,
    fallback: 1,
  };
  return map[intent] ?? 3;
}

function updateScore(){
  // Keep it user-friendly: show 0 at start instead of 1 due to any tiny increments.
  awarenessScore = clamp(Math.round(awarenessScore), 0, 100);
  const mini = els('#scoreMini');
  if(mini) mini.textContent = `${awarenessScore} / 100`;
}

async function sendChat(message){
  const chatWindow = els('#chatWindow');
  if(!chatWindow) return;

  // Append user message
  chatWindow.appendChild(createMessage('user', {text: message}));
  scrollChatToBottom();

  showTyping(true);

  try{
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({message})
    });

    const data = await res.json();
    showTyping(false);

    const botIntent = data.intent || 'fallback';
    const botText = data.response || '';
    const tips = data.tips || [];

    chatWindow.appendChild(createMessage('bot', {text: botText, tips, botName: 'CyberSafe AI'}));
    scrollChatToBottom();

    // Update awareness score
    awarenessScore = clamp(awarenessScore + computeScoreFromIntent(botIntent), 0, 100);
    updateScore();
  }catch(e){
    showTyping(false);
    const errMsg = 'Network error. Make sure the Flask server is running at http://127.0.0.1:5000';
    chatWindow.appendChild(createMessage('bot', {text: errMsg, tips: [], botName: 'CyberSafe AI'}));
    scrollChatToBottom();
  }
}

function renderFaq(){
  const faq = els('#faqList');
  if(!faq) return;

  const items = [
    {q: 'What is phishing?', a: 'Phishing is a social engineering attack that tries to steal your credentials or money by pretending to be a trustworthy organization—often via fake emails, websites, or messages.'},
    {q: 'How can I stay safe online?', a: 'Use strong unique passwords, enable MFA, watch for phishing/scams, keep your device updated, avoid suspicious downloads, and be careful with public WiFi.'},
    {q: 'How to create strong passwords?', a: 'Use long length (12+), avoid personal info, and use unique passwords per account. Prefer a password manager and enable MFA when possible.'},
    {q: 'What is malware and ransomware?', a: 'Malware is malicious software. Ransomware is a type of malware that encrypts your files and demands payment.'},
    {q: 'How to identify fake emails and websites?', a: 'Check the sender’s domain, look for suspicious links/grammar, and verify URLs carefully before entering credentials.'},
    {q: 'How to avoid OTP scams?', a: 'Never share OTP/verification codes. Legit services will not ask you for your OTP—if you didn’t request it, stop and verify via official channels.'}
  ];

  faq.innerHTML = items.map(it => `
    <div class="faq-item">
      <div class="faq-q">${it.q}</div>
      <div class="faq-a">${it.a}</div>
    </div>
  `).join('');
}

function hydrateStaticTips(){
  // Tip cards displayed in chat tab and awareness tab.
  const tipsGrid = els('#tipsGrid');
  const awarenessCards = els('#awarenessCards');
  const preventionTips = els('#preventionTips');

  const cards = [
    {title:'Phishing Attacks', desc:'Attackers trick you into revealing credentials using fake emails/pages.', tips:['Verify sender/domain','Don’t click urgent links','Never share passwords/OTPs']},
    {title:'Password Security', desc:'Use long unique passwords and enable MFA to prevent account takeover.', tips:['12+ characters','Use password manager','Enable 2FA/MFA']},
    {title:'Social Engineering', desc:'Manipulation using urgency/impersonation to bypass caution.', tips:['Verify requests via official channels','Pause if pressured','Confirm identity before sharing']},
    {title:'Malware & Ransomware', desc:'Malicious software that can steal data or lock files.', tips:['Avoid suspicious attachments','Keep OS/apps updated','Maintain backups']},
    {title:'Safe Browsing', desc:'Avoid malicious sites and downloads caused by redirects/pop-ups.', tips:['Check URL carefully','Avoid “download now” buttons','Use reputable security tools']},
    {title:'OTP & Scam Awareness', desc:'Never share verification codes. Scammers use urgency to steal access.', tips:['Never disclose OTP','Contact official support','Enable security alerts']},
    {title:'Email Security', desc:'Treat unexpected attachments and links as suspicious.', tips:['Use spam filters','Don’t enable macros','Verify before logging in']},
    {title:'Fake Website Detection', desc:'Look for domain typos and suspicious security details.', tips:['Check domain spelling','Use bookmarks','Verify certificate/address bar']},
    {title:'Public WiFi Risks', desc:'Public networks can expose you to MITM attacks.', tips:['Avoid sensitive logins','Use VPN','Forget/disable unknown WiFi']},
    {title:'Privacy Protection & Digital Footprint', desc:'Limit sharing and review permissions to reduce targeted scams.', tips:['Review privacy settings','Avoid oversharing','Control app permissions']},
  ];

  if(tipsGrid){
    tipsGrid.innerHTML = cards.slice(0,6).map(c => `
      <div class="card">
        <div class="card-title">${c.title}</div>
        <div class="card-desc">${c.desc}</div>
        <div class="tip-list">${c.tips.map(t => `<div class="tip-pill">${t}</div>`).join('')}</div>
      </div>
    `).join('');
  }

  if(awarenessCards){
    awarenessCards.innerHTML = cards.map(c => `
      <div class="card">
        <div class="card-title">${c.title}</div>
        <div class="card-desc">${c.desc}</div>
      </div>
    `).join('');
  }

  if(preventionTips){
    preventionTips.innerHTML = [
      {t:'Enable MFA/2FA everywhere you can.'},
      {t:'Never share OTPs/passwords, even with “support”.'},
      {t:'Verify URLs and email senders before entering credentials.'},
      {t:'Keep OS/apps updated and avoid suspicious downloads.'},
      {t:'Be cautious with public WiFi; use VPN for extra protection.'},
      {t:'Review privacy settings and limit what you post publicly.'},
    ].map(x => `<div class="card"><div class="card-title">Prevention</div><div class="card-desc">${x.t}</div></div>`).join('');
  }
}

async function initQuiz(){
  const quizQuestion = els('#quizQuestion');
  const quizOptions = els('#quizOptions');
  const quizProgress = els('#quizProgress');
  const quizScore = els('#quizScore');
  const quizResult = els('#quizResult');
  const nextBtn = els('#nextBtn');
  const restartBtn = els('#restartQuizBtn');

  if(!quizQuestion || !quizOptions) return;

  const data = await fetch('/api/quiz').then(r=>r.json());
  const questions = data.quiz || [];

  let idx = 0;
  let score = 0;
  let answered = false;
  let selectedIndex = -1;

  function awarenessLevel(score){
    if(score >= 9) return {label:'Excellent', color:'var(--neon)'};
    if(score >= 6) return {label:'Good', color:'var(--neon2)'};
    if(score >= 3) return {label:'Basic', color:'var(--neon2)'};
    return {label:'Needs Improvement', color:'var(--danger)'};
  }

  function updateUI(){
    quizProgress.textContent = `${idx + 1} / ${questions.length}`;
    quizScore.textContent = `Score: ${score}`;
  }

  function renderQuestion(){
    const q = questions[idx];
    answered = false;
    selectedIndex = -1;

    quizQuestion.textContent = q.question;
    quizOptions.innerHTML = q.options.map((opt, optIndex) => `
      <button type="button" class="option-btn" data-index="${optIndex}">${opt}</button>
    `).join('');

    nextBtn.disabled = true;
    quizResult.textContent = '';

    elList('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if(answered) return;
        answered = true;
        selectedIndex = Number(btn.dataset.index);

        elList('.option-btn').forEach(b => b.disabled = true);

        const correct = q.answerIndex;
        if(selectedIndex === correct){
          score += 1;
          btn.classList.add('correct');
          quizResult.textContent = 'Correct! ✅';
        }else{
          btn.classList.add('wrong');
          // mark correct
          const correctBtn = els(`.option-btn[data-index="${correct}"]`);
          if(correctBtn) correctBtn.classList.add('correct');
          quizResult.textContent = 'Not quite. Review the chatbot tips for help.';
        }

        updateUI();
        nextBtn.disabled = false;

        // update global awareness score slightly
        awarenessScore = clamp(awarenessScore + (selectedIndex === q.answerIndex ? 6 : 1), 0, 100);
        updateScore();
      });
    });

    updateUI();
  }

  nextBtn.addEventListener('click', () => {
    idx += 1;
    if(idx >= questions.length){
      const lvl = awarenessLevel(score);
      quizResult.innerHTML = `Quiz complete! <span style="color:${lvl.color}">${lvl.label}</span> — Final score: ${score} / ${questions.length}.`;
      nextBtn.disabled = true;
      return;
    }
    renderQuestion();
  });

  restartBtn.addEventListener('click', () => {
    idx = 0;
    score = 0;
    quizResult.textContent = '';
    elList('.option-btn').forEach(b => (b.disabled = false));
    renderQuestion();

    // reset score slightly (keep chat-based score)
    updateScore();
  });

  renderQuestion();
}

document.addEventListener('DOMContentLoaded', () => {
  // Sidebar routing
  elList('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => setActivePage(btn.dataset.target));
  });

  // Theme toggle (dark -> light)
  const themeToggle = els('#themeToggle');
  const body = document.body;
  themeToggle?.addEventListener('click', () => {
    body.classList.toggle('light');
  });

  // Start chat
  els('#startChatBtn')?.addEventListener('click', () => {
    setActivePage('chat');
    els('#userInput')?.focus();
  });

  els('#viewTipsBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    setActivePage('chat');
    window.scrollTo({top: document.body.scrollHeight*0.35, behavior:'smooth'});
  });

  els('#clearChatBtn')?.addEventListener('click', () => {
    const chatWindow = els('#chatWindow');
    if(!chatWindow) return;
    chatWindow.innerHTML = '';
    chatWindow.appendChild(createMessage('bot', {text: 'Hi! I’m your Cybersecurity Awareness assistant. Ask me anything about phishing, passwords, scams, malware, or safe browsing.'}));
    awarenessScore = 0;
    updateScore();
  });

  els('#goToChatFromFaq')?.addEventListener('click', () => setActivePage('chat'));

  // Tips + FAQ hydration
  hydrateStaticTips();
  renderFaq();

  // Chat
  const form = els('#chatForm');
  const userInput = els('#userInput');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = (userInput.value || '').trim();
    if(!msg) return;
    userInput.value = '';
    await sendChat(msg);
  });

  // Auto-scroll on load
  scrollChatToBottom();

  // Quiz
  initQuiz();

  // Fill mini stats
  updateScore();
});

