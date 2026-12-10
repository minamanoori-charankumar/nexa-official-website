export const email = 'contact.nexa.techx@gmail.com';
export const preview = 'https://nexa-two-gray.vercel.app/';
export const nav = [
  ['About', '/about'], ['Services', '/services'], ['Products', '/products'],
  ['AI Lab', '/ai-lab'], ['Projects', '/projects'], ['Insights', '/insights']
];

export const services = [
  ['web', 'Website development', 'Launch a clear, credible web presence that’s easy to find and use.',
    'We build marketing sites, product sites and web platforms around the tasks your visitors need to complete. Work can cover information architecture, accessible interfaces, performance and deployment.'],
  ['software', 'Software & application development', 'Turn a manual process or a product idea into software people can use.',
    'We define core workflows, design the data model and build the interface and APIs. The aim is to make the system easier to operate, extend and hand over.'],
  ['automation', 'AI solutions & automation', 'Give teams back time on repetitive work while keeping review where it matters.',
    'We identify suitable tasks such as summarisation, document triage or drafting, then define quality checks, human approvals and a fallback before connecting the workflow to live systems.'],
  ['saas', 'SaaS development', 'Build the first dependable version of a subscription product.',
    'We can scope onboarding, account roles, tenant boundaries, billing integration and the product workflows that customers need to get value.'],
  ['security', 'Cybersecurity', 'Find and prioritise gaps in how your software and information are protected.',
    'Our focus is defensive work such as threat modelling, secure design reviews, access control, logging and remediation planning. Review scope and authorisation are agreed up front.'],
  ['design', 'UI/UX design', 'Make important tasks easier to understand and complete.',
    'We map user journeys, prototype critical screens and establish reusable interface patterns. Accessibility and validation against real tasks guide decisions.'],
  ['transformation', 'Digital transformation', 'Replace disconnected tools and manual handoffs with workflows your team can support.',
    'We map the current process, decide what to keep, and plan integrations, migration and adoption in phases.']
];

export const products = [
  { id: 'workspace', name: 'NEXA Workspace', status: 'Live preview', theme: 'paper',
    summary: 'Explore the existing public preview of NEXA Workspace.', href: preview, action: 'Open live preview' },
  { id: 'desktop', name: 'NEXA Desktop Assistant', status: 'In development', theme: 'ink',
    summary: 'A desktop assistant in development. Public release details will be shared when available.', href: '/contact?category=General%20Enquiry', action: 'Ask about the product' },
  { id: 'future', name: 'Future NEXA products', status: 'Conceptual', theme: 'clay',
    summary: 'Early product ideas explore how intelligent workflows could fit into tools people use every day.', href: '/ai-lab', action: 'Explore the research' }
];

export const research = [
  ['AI systems', 'Explore how to evaluate model outputs, choose tools and surface uncertainty in an interface.'],
  ['Multi-agent architectures', 'Study how bounded roles, explicit handoffs and deterministic orchestration can make a system easier to inspect.'],
  ['AI automation', 'Compare human approval, rules and model assistance for routine internal tasks.'],
  ['Intelligent workflows', 'Explore how people can review, correct and resume a workflow when a step fails.'],
  ['Experimental technologies', 'Prototype ideas in isolation and use measured outcomes to decide what merits further investment.']
];

export const articles = [
  { id: 'designing-for-review', category: 'Engineering', title: 'Designing AI workflows people can review',
    summary: 'Where to place checks, how to show evidence and what a retry should preserve.',
    sections: [
      ['Define the point of review', 'Review is easiest when a person can see the proposed action before it takes effect. Start by writing down what someone needs to verify, how they can correct the result, and what the system does while it waits.'],
      ['Keep evidence close to the decision', 'Show the source, relevant excerpt and uncertainty together. A reviewer should be able to understand why the workflow reached its current state and return to the original material when needed.'],
      ['Make retries deliberate', 'A retry should preserve approved decisions and rerun only the work that failed. Record the inputs and outputs of each attempt so people can distinguish a correction from a duplicate action.']
    ] },
  { id: 'planning-the-first-release', category: 'Product development', title: 'Planning a first software release',
    summary: 'Use one complete user journey to decide what belongs in the first version.',
    sections: [
      ['Pick one journey', 'Choose a user, a concrete starting situation and a result the user can recognise. Walk through the journey with people who do the work today, including the steps outside the software.'],
      ['Build the whole path', 'Include the permission checks, empty states and recovery paths that make the journey usable. A small end-to-end release lets you test where people get stuck and which assumptions were wrong.'],
      ['Set an observable release criterion', 'Decide what evidence will show the path works. You might track which tasks finish, ask users to describe where they hesitated, and review what happens when data is missing.']
    ] }
];
