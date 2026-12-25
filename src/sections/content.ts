export const chapters = [
  {
    id: 'ai', short: 'AI', name: 'AI adoption and innovation', tone: 'light', side: 'left',
    title: 'Put AI at the core, not on the side.',
    body: 'We find the work in your company where AI pays off, build it into how people already operate, and help your team run it without us. You move while competitors are still discussing it.',
    list: ['Opportunity mapping', 'Pilots on your own data', 'Team training and rollout'],
  },
  {
    id: 'security', short: 'Security', name: 'Cybersecurity', tone: 'dark', side: 'right',
    title: 'Attackers have agents now. So should your defence.',
    body: 'We test and protect your applications, your website and the business logic behind them, including against AI agents that probe, phish and inject instructions at machine speed.',
    list: ['Penetration testing', 'Agent and prompt-injection defence', 'Monitoring and response'],
  },
  {
    id: 'consulting', short: 'Consulting', name: 'Consulting', tone: 'light', side: 'left',
    title: 'See the whole route before you move.',
    body: 'Expert guidance on technology strategy and digital transformation. You get a clear order of steps, the reasons behind it, and solutions that still hold when you grow.',
    list: ['Technology strategy', 'Transformation roadmap', 'Architecture that scales'],
  },
  {
    id: 'automation', short: 'Automation', name: 'Automation excellence', tone: 'ember', side: 'right',
    title: 'Work that keeps moving on its own.',
    body: 'We connect your systems and hand the repetitive steps to intelligent automation. Costs come down, and people get their time back for decisions.',
    list: ['Process discovery', 'Workflow and agent automation', 'Human approval where it matters'],
  },
  {
    id: 'development', short: 'Development', name: 'Full stack development', tone: 'light', side: 'left',
    title: 'Rebuild the software you’ve outgrown.',
    body: 'We rewrite outdated applications in current technology, piece by piece, while the old one keeps running. What you get back is ready for AI and agents from day one.',
    list: ['Legacy rewrites', 'APIs that agents can use', 'Cloud-native delivery'],
  },
] as const
