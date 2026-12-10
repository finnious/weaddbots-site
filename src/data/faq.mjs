export const faqGroups = [
  {
    title: 'Understanding AI automation',
    items: [
      {
        q: 'What is AI automation for small businesses?',
        a: [
          'AI automation uses tools to handle repetitive business tasks.',
          'That includes responding to leads, routing inquiries, processing data, connecting tools, and generating reports.',
          'For a small business, this usually means a lightweight layer on tools you already use, such as Google Workspace, a CRM, or accounting software.',
          'It does not start with custom software or an IT department.',
        ],
      },
      {
        q: 'What does AI automation actually look like for a small business?',
        a: [
          'It usually starts with one friction point.',
          'That might be a slow reply to a lead, a repetitive data entry task, or two tools that do not talk to each other.',
          'We use platforms such as Zapier, GoHighLevel, and Google Workspace to build automations that run in the background.',
          'Most businesses see a first automation working within a week or two.',
        ],
      },
      {
        q: 'How do I know if my business is ready for AI automation?',
        a: [
          'You are ready if the business is already generating activity and the repetitive work is drowning the team.',
          'Missed follow-ups, slow responses, and manual chaos are the usual signs.',
          'You need to know what is eating the time. That is the starting point.',
        ],
      },
      {
        q: 'What industries does WeAddBots work with?',
        a: [
          'Established small and mid-sized businesses.',
          'Retail, service companies, professional firms, restaurants, healthcare practices, and others.',
          'The common thread is a business that already generates activity and is stuck in repetitive work.',
          'If a process runs the same way every time, there is likely an automation in it.',
        ],
      },
      {
        q: 'Do I need technical skills to use AI automation?',
        a: [
          'No. We build and manage the automations.',
          'Once they are set up, most of them run in the background.',
          'If you can use email and a web browser, you can use the systems we build.',
          'Training and documentation are included so the team knows what is happening.',
        ],
      },
      {
        q: 'Do I need to replace my current tools and systems?',
        a: [
          'Not usually. That is the point.',
          'We layer automations on Google Workspace, QuickBooks, a CRM, or spreadsheets.',
          'A rip-and-replace is never the first recommendation.',
          'We connect what is already working.',
        ],
      },
      {
        q: 'Can AI automation work with my existing CRM?',
        a: [
          'Yes. We integrate with GoHighLevel, Salesforce, HubSpot, and others.',
          'Zapier, Google Apps Script, and webhooks connect to a large set of apps.',
          'If your tool has an integration or an API, it can usually be connected.',
        ],
      },
    ],
  },
  {
    title: 'Working with us',
    items: [
      {
        q: 'How much does AI automation consulting cost?',
        a: [
          'The 20-minute discovery call is free.',
          'We price the work after we understand the friction.',
          'It is usually a focused sprint, not a retainer.',
          'There is no public rate card.',
        ],
      },
      {
        q: 'What is the free 20-minute discovery call?',
        a: [
          "Here's the thing. Most owners know AI could help, and they do not know where to start.",
          'Twenty minutes is for that question.',
          'You describe the repetitive tasks, the bottlenecks, and what falls through the cracks.',
          'We look at the tools you already pay for and whether a systems layer would help.',
          "If it isn't a fit, we'll tell you.",
        ],
        link: { href: '/contact#book-a-call', text: 'Book a call' },
      },
      {
        q: 'What happens after I fill out the contact form?',
        a: [
          'Scott Finney reviews every submission.',
          'You get a response with initial observations.',
          'If it makes sense for both sides, the next step is the free 20-minute discovery call.',
          'You should leave with at least one actionable idea, whether or not we work together.',
        ],
      },
      {
        q: 'How long does it take to see results?',
        a: [
          'Most first automations are working within the first week.',
          'A simple lead response can be live in a day.',
          'More complex multi-step workflows typically take two to four weeks.',
          'First wins come in a week or two, not months.',
        ],
      },
      {
        q: 'What tools does WeAddBots use?',
        a: [
          'The core stack includes Zapier, GoHighLevel, Google Apps Script, and webhooks.',
          'For language work: ChatGPT and Claude.',
          'Everything sits on the tools you already use.',
          'We do not lock you into a proprietary platform.',
        ],
      },
      {
        q: "What's the difference between WeAddBots and hiring a developer?",
        a: [
          'A developer builds custom software from scratch.',
          'That can be slow to ship and hard to maintain.',
          'We use no-code and low-code platforms to connect the tools you already have.',
          'The result is faster implementation, days instead of months, and systems you can understand without writing code.',
        ],
      },
      {
        q: 'Is WeAddBots only for Memphis businesses?',
        a: [
          'We serve US-based businesses.',
          'We are based in Memphis, TN.',
          'The in-person meetup is in the Memphis area.',
          'The automation work itself can be done remotely.',
        ],
      },
    ],
  },
  {
    title: 'Memphis AI Meetup',
    items: [
      {
        q: 'Is the Memphis AI Meetup really free?',
        a: [
          'Yes. It is free.',
          'Coffee and conversation, not a tech event.',
          'No pitch, no slides, no selling.',
          '30+ business owners have attended so far.',
        ],
        link: { href: '/events/memphis-ai-meetup', text: 'See the next meetup' },
      },
      {
        q: 'What happens at the Memphis AI Meetup?',
        a: [
          'It is 30 minutes over coffee.',
          'Bring what you used AI for this week.',
          'The room is for operators already using AI, not a 101.',
          'No slides. No selling.',
        ],
      },
      {
        q: 'Where and when are the meetups held?',
        a: [
          'The date, time, and venue are on the meetup page.',
          'Upcoming dates on file are at Congregation Coffee in Germantown.',
          'Join the email list if you want each week in your inbox.',
        ],
        link: { href: '/events/memphis-ai-meetup', text: 'See upcoming dates' },
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((group) => group.items);
