/* Copy for the service pages at /services/[slug]. Authored here, not in Sanity,
   because each page is written as one argument around a search phrase.

   Every client claim comes from that client's record or testimonial in Sanity.
   Do not add numbers, credentials or project details that are not on record.

   `cardTitle` is the homepage service card (a Sanity service title) that links to
   the page. `quoteId` is a testimonial _id; the quote is read live from Sanity
   and left out if that document is gone. */
export const SERVICES = [
  {
    slug: 'mvp-development',
    cardTitle: 'Full-Stack Development',
    name: 'MVP development',
    serviceType: 'MVP development',
    title: 'MVP Development Company for Startups',
    description:
      'We design, build and launch the first version of your product as a web or mobile app. See what goes in an MVP, how we work and what drives the cost.',
    heading: ['MVP development for ', 'startups'],
    lede: 'We design, build and launch the first version of your product, on the web, on phones or both. The people who scope it are the people who write it.',
    blocks: [
      {
        heading: 'What goes in a first version',
        intro:
          'An MVP (minimum viable product) lets real users do the one task your product exists for. You learn from what they do, then decide what to build next.',
        groups: [
          {
            title: 'Build now',
            items: [
              'The one task a user came for, from start to finish',
              'Accounts and permissions, where the task needs them',
              'Payments, if you are testing whether people will pay',
              'Tracking on the main steps, so you can see where people stop',
            ],
          },
          {
            title: 'Leave for later',
            items: [
              'Admin screens a spreadsheet can replace for now',
              'Settings no user has asked for',
              'A second platform, until the first one has users',
            ],
          },
        ],
      },
      {
        heading: 'MVP development services',
        items: [
          { title: 'Scope and prototype', body: 'We cut the idea down to what a first user needs, then put a clickable version in front of people before writing the full product.' },
          { title: 'Web apps', body: 'Built with React and Next.js, including SaaS platforms, marketplaces and customer portals.' },
          { title: 'Mobile apps', body: 'Built with React Native, so iOS and Android share one codebase.' },
          { title: 'Data and AI features', body: 'Dashboards, recommendations, chatbots and connections to AI models, when the product depends on them.' },
        ],
      },
      {
        heading: 'First versions we have built',
        quoteId: 'testimonial-rashmi-medicle',
        items: [
          { title: 'Medicle AI', body: 'Medicle AI keeps a family’s health story in one place. We built their doctor app and got it in front of their target customers.', href: 'https://www.medicle.ai/' },
          { title: 'Collected', body: 'A marketplace for pre-owned luxury watches. We built the inventory system, the dealer portal and the price analytics dashboard.', href: 'https://app.collected.io/shop' },
          { title: 'Spoolfox', body: 'Our own 3D printing marketplace, where customers post a job and vetted local makers bid on it.', href: '/products/spoolfox' },
        ],
      },
      {
        heading: 'How a project runs',
        steps: [
          { title: 'Agree the scope', body: 'You tell us who the product is for and what you need to learn. We agree the scope, price and timeline in writing.' },
          { title: 'Prototype', body: 'You try the main flow early, while changes are still cheap.' },
          { title: 'Build', body: 'You see working software as it is built and can change priorities along the way.' },
          { title: 'Launch and learn', body: 'We release it, watch how people use it and plan the next version with you.' },
        ],
      },
    ],
    faqs: [
      { q: 'How much does an MVP cost?', a: 'It depends on the number of user types, the systems it connects to and whether you need web, mobile or both. Tell us what you are building and we will price a defined scope before you commit.' },
      { q: 'How long does it take?', a: 'Scope decides it. A single flow on one platform takes far less time than a marketplace with buyers, sellers and payments. The timeline is agreed with the scope, and cutting features is the surest way to shorten it.' },
      { q: 'Should we start with a web app or a mobile app?', a: 'Start where your users already do the task. A web app is quicker to change and needs no app store review. Choose mobile first when the product needs the camera, notifications or use on the move.' },
      { q: 'What happens after launch?', a: 'We can keep building with you or hand over to your own team. Our work with Collected has continued through several rebuilds.' },
    ],
    cta: { heading: 'Tell us what you want to build', body: 'A few lines about the product and who it is for is enough to start. We reply within one business day.' },
  },
  {
    slug: 'fractional-cto',
    cardTitle: 'Fractional CTO',
    name: 'Fractional CTO',
    serviceType: 'Fractional CTO services',
    title: 'Fractional CTO Services for Startups',
    description:
      'Part-time senior technical leadership for startups: architecture review, hiring, vendor selection and technical due diligence, without a full-time hire.',
    heading: ['Fractional CTO services for ', 'startups'],
    lede: 'Senior technical leadership for your startup, for the part of the week you need it. We help you decide what to build, who should build it and what to fix first.',
    blocks: [
      {
        heading: 'What a fractional CTO does',
        intro:
          'A fractional CTO is a technical leader who works with your company part-time. They make the same decisions a full-time CTO would, and answer to the founders in the same way.',
        items: [
          { title: 'Architecture review', body: 'We read the code and the infrastructure, then give you a ranked list of what will hurt first as you grow.' },
          { title: 'Team scaling', body: 'We define the next roles, help interview for them and set up how the team plans, reviews and releases work.' },
          { title: 'Vendor selection', body: 'We compare agencies, platforms and tools against what you need, and read the proposals with you.' },
          { title: 'Technical due diligence', body: 'We prepare you for an investor’s technical questions, or assess a company you plan to buy or invest in.' },
        ],
      },
      {
        heading: 'When a startup needs one',
        groups: [
          {
            title: 'A good fit',
            items: [
              'You have a product and no technical founder',
              'Your developers are strong, but nobody owns the long-term decisions',
              'You are about to raise, and investors will look at the technology',
              'An agency is building your product and you cannot judge the work',
            ],
          },
          {
            title: 'Hire full-time instead',
            items: [
              'Technology is the product and needs daily leadership',
              'You already have several engineering teams to manage',
            ],
          },
        ],
      },
      {
        heading: 'Advice from people who still ship',
        quoteId: 'testimonial-zach-collected',
        intro:
          'We build software for clients and run three products of our own: Spoolfox, Certifico and PortableMonitor. The advice you get comes from people who also have to maintain what they recommend.',
      },
      {
        heading: 'How an engagement works',
        steps: [
          { title: 'Review', body: 'We start with your product, code, team and plans, and tell you what we would change first.' },
          { title: 'Agree the role', body: 'We set the hours, the decisions we own and the ones that stay with you.' },
          { title: 'Lead', body: 'We join the planning and hiring conversations and stay reachable between them.' },
          { title: 'Hand over', body: 'When you are ready for a full-time CTO, we help you hire and brief them.' },
        ],
      },
    ],
    faqs: [
      { q: 'How much does a fractional CTO cost?', a: 'It depends on the hours each month and what you need us to own. A one-off architecture review costs less than leading a team week to week. We agree a price once we know which one you need.' },
      { q: 'What is the difference between a fractional CTO and a consultant?', a: 'A consultant usually answers a defined question and leaves. A fractional CTO stays, makes decisions with you and is answerable for how they turn out.' },
      { q: 'Can you build the product as well?', a: 'Yes. Many of our clients come to us for the build. If you want independent advice about another agency, tell us at the start and we will keep to the advisory role.' },
      { q: 'Do you work in our time zone?', a: 'We are based in Bengaluru and work with clients abroad. We agree the overlapping hours with you before we start.' },
    ],
    cta: { heading: 'Tell us what you need to decide', body: 'Describe the product, the team and the decision in front of you. We reply within one business day.' },
  },
  {
    slug: 'ai-agent-development',
    cardTitle: 'AI Engineering',
    name: 'AI agent development',
    serviceType: 'AI agent development',
    title: 'AI Agent Development Company',
    description:
      'We design, build and run custom AI agents that work inside the software you already use. See what we build, how we test agents and what drives the cost.',
    heading: ['Custom AI agent ', 'development'],
    lede: 'We design, build and run AI agents that take repeated work off your team, inside the software you already use.',
    blocks: [
      {
        heading: 'What we build',
        intro:
          'An AI agent is software that uses an AI model to work through a task in steps. It can look things up, use your tools and stop to ask a person when it should.',
        items: [
          { title: 'Task agents', body: 'Agents for work such as sorting requests, preparing drafts or updating records, with a person approving the steps that matter.' },
          { title: 'Answers from your own documents', body: 'Retrieval (RAG) pipelines that find the right passage in your files and show where each answer came from.' },
          { title: 'AI in your existing product', body: 'We connect AI models to the web app, mobile app or internal tool you already have.' },
          { title: 'Chatbots', body: 'For support and sales questions, with a clear route to a person.' },
        ],
      },
      {
        heading: 'Chatbot or agent',
        groups: [
          {
            title: 'Choose a chatbot when',
            items: ['People ask questions and need an answer', 'The answers already exist in your documents', 'Nothing has to change in another system'],
          },
          {
            title: 'Choose an agent when',
            items: ['The task takes several steps', 'It has to read or update other software', 'You can describe what a finished task looks like'],
          },
        ],
      },
      {
        heading: 'How we test an agent before launch',
        steps: [
          { title: 'Collect real cases', body: 'We gather examples of the task from your team, including the awkward ones, with the right result for each.' },
          { title: 'Measure against them', body: 'The agent runs on those cases after every change, so you can see whether it improved.' },
          { title: 'Limit what it can do', body: 'It gets access only to the systems it needs. Actions that are hard to undo wait for a person.' },
          { title: 'Start small', body: 'A few people use it first. We read the logs with you before it reaches everyone.' },
        ],
      },
      {
        heading: 'AI work for EXL',
        quoteId: 'testimonial-gautam-punj',
        intro:
          'EXL is a global data analytics and AI company. We helped their team build a recommendation engine for one of their travel clients.',
      },
    ],
    faqs: [
      { q: 'How much does a custom AI agent cost?', a: 'The main drivers are how many systems it connects to, how costly a mistake would be and how many tasks it handles each month. There is also a running cost for the AI model, which we estimate before you commit.' },
      { q: 'Which AI models do you use?', a: 'We choose for the task after testing on your own cases. Accuracy, speed, price and where your data may be processed all count.' },
      { q: 'What do you need from us to start?', a: 'One task you want off someone’s desk, a person who knows it well and a set of past examples.' },
      { q: 'What if the agent gets something wrong?', a: 'It will at times, so we plan for it. Risky steps need approval, every action is logged and the agent hands over to a person when it is unsure.' },
    ],
    cta: { heading: 'Tell us which task to take off your team', body: 'Describe how it is done today and which tools it touches. We reply within one business day.' },
  },
]

export function getService(slug) {
  return SERVICES.find((service) => service.slug === slug)
}
