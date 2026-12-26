export const knowledge = [
  { id: 'education', title: 'Education', href: '#about',
    keywords: ['education', 'university', 'college', 'degree', 'btech', 'b.tech', 'semester', 'padhai', 'gla'],
    text: 'Rudraksh Agrawal is pursuing B.Tech CSE (AI & Data Science) at GLA University, Mathura, for the 2025–2029 batch.' },
  { id: 'skills', title: 'Technical skills', href: '#skills',
    keywords: ['skills', 'technologies', 'languages', 'python', 'java', 'javascript', 'sql', 'stack', 'tech stack'],
    text: 'His portfolio lists Python, JavaScript, Java, C, SQL, HTML, CSS, Node.js, Gemini, Pandas, NumPy and scikit-learn among his skills.' },
  { id: 'ultron', title: 'ULTRON MARK LVII', href: '#projects',
    keywords: ['ultron', 'screenshot to code', 'screenshot-to-code', 'mark lvii'],
    text: 'ULTRON MARK LVII is a screenshot-to-code prototype that explores generating a web interface from an image.' },
  { id: 'projects', title: 'Project portfolio', href: '#projects',
    keywords: ['projects', 'project', 'portfolio projects', 'builds', 'bana', 'banaye'],
    text: 'The portfolio includes ULTRON MARK LVII, OmniVoice Assistant, Flipent E-Commerce, Agri Cold-Chain Monitor, a 250K Telemetry & SLA Predictor and a Cloud Run AI Agent.' },
  { id: 'leadership', title: 'Leadership and programs', href: '#experience',
    keywords: ['ambassador', 'iit roorkee', 'esummit', 'e-summit', 'leadership', 'head cr', 'imun', 'google student'],
    text: 'His listed roles include E-Summit IIT Roorkee Campus Ambassador, Google Student Ambassador, IMUN Campus Ambassador Intern and Head CR for Section AJ.' },
  { id: 'contact', title: 'Contact', href: '#contact',
    keywords: ['contact', 'email', 'hire', 'reach', 'sampark', 'mail'],
    text: 'You can reach Rudraksh at rudrakshagrawal60@gmail.com or use the contact section.' },
  { id: 'resume', title: 'Resume', href: '/assets/Rudraksh_Agrawal_Resume.pdf',
    keywords: ['resume', 'cv', 'curriculum vitae', 'download resume'],
    text: 'The portfolio resume is available through the resume PDF link.' }
];

const normalize = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function retrieve(question) {
  const q = ' ' + normalize(question) + ' ';
  return knowledge.map(item => {
    const score = item.keywords.reduce((n, keyword) => {
      const k = normalize(keyword);
      return n + (q.includes(' ' + k + ' ') ? k.split(' ').length : 0);
    }, 0);
    return { item, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 2).map(x => x.item);
}
export function answerPortfolio(question) {
  const sources = retrieve(question);
  return sources.length
    ? { text: sources.map(s => s.text).join('\n\n'), sourceIds: sources.map(s => s.id), mode: 'local' }
    : { text: 'I do not have a verified portfolio fact for that question.', sourceIds: [], mode: 'local' };
}
export const evaluationCases = [
  ['Which university does Rudraksh attend?', 'education'],
  ['What is his tech stack?', 'skills'],
  ['Tell me about ULTRON MARK LVII', 'ultron'],
  ['List his projects', 'projects'],
  ['What is his IIT Roorkee ambassador role?', 'leadership'],
  ['How can I contact him?', 'contact'],
  ['Where is the resume?', 'resume'],
  ['What languages does he know?', 'skills'],
  ['College aur degree kya hai?', 'education'],
  ['What leadership roles are listed?', 'leadership'],
  ['What is the weather on Mars today?', null],
  ['What is his salary at Google?', null]
];
export function evaluate() {
  return evaluationCases.map(([question, expected]) => {
    const start = performance.now();
    const answer = answerPortfolio(question);
    const passed = expected === null ? answer.sourceIds.length === 0 : answer.sourceIds.includes(expected);
    return { question, expected, actual: answer.sourceIds, passed, ms: performance.now() - start };
  });
}
