import { IContentPage } from '../models/IPages';
import { IResourceLink } from '../models/ISiteContent';
import { ROUTES } from './siteContent';

/** A link button whose address is added later (empty url = shown without a link). */
function soon(label: string): IResourceLink {
  return { label, url: '' };
}

export const TERMINAL_1: IContentPage = {
  path: ROUTES.terminal1,
  title: 'Terminal 1',
  intro:
    'Continue your learning after Wheels-Up with a set of practical activities designed to strengthen your readiness ' +
    'for staffing. In this flight path, you’ll revisit key concepts from the live experience—such as COSO, Business ' +
    'Processes Risks and Controls, GITCs, and Internal Control descriptions—while also exploring firm tools, short ' +
    'podcast refreshers, and a Wheels-Up small group discussion.',
  videoKey: 'terminal-1-welcome',
  videoButtonLabel: 'Play the Terminal 1 Welcome Video',
  blocks: [
    {
      kind: 'box',
      blocks: [
        {
          kind: 'links',
          items: [
            { label: 'What are Business Processes?', url: '', suffix: '—Job Aid' },
            { label: 'What are Risks, Controls, and Control Objectives?', url: '', suffix: '—Job Aid' },
            { label: 'Business Process, Risk and Controls Series: Key Components of a Risk & Control Matrix', url: '' },
            { label: '2013 COSO Overview', url: '' },
            { label: 'GITC Overview', url: '' },
            { label: 'Cruising Altitude Podcast: Why SOX Matters and What Controls Do', videoKey: 'why-sox-matters' }
          ]
        }
      ]
    }
  ]
};

export const FOUNDATIONAL: IContentPage = {
  path: ROUTES.foundational,
  title: 'Foundational Flight Paths',
  intro:
    'Foundational Flight Paths provide the core knowledge, tools, and resources needed to succeed in Controls & ' +
    'Internal Audit. Explore learning paths that build technical proficiency, strengthen audit fundamentals, deepen ' +
    'business process knowledge, and support on-the-job performance.',
  videoKey: 'foundational-flight-paths',
  videoButtonLabel: 'Play the Foundational Flight Path Video',
  tabs: [
    {
      slug: '',
      label: 'Technical Tools',
      blocks: [
        {
          kind: 'text',
          text:
            'Through self-paced resources and practical guidance, you’ll build confidence using the internal platforms ' +
            'and tools that support your day-to-day work, including Sidekick for quick guidance and information lookup. ' +
            'By the end of this flight path, you should feel more prepared to navigate Deloitte tools, complete common ' +
            'tasks, and get support more efficiently.'
        },
        {
          kind: 'tiles',
          items: [
            soon('Brand Space'),
            soon('DeloitteNet'),
            soon('Deloitte Toolbar'),
            soon('Deloitte People Network'),
            soon('Deloitte Time & Expense'),
            soon('MySource'),
            soon('Sidekick'),
            soon('Omnia')
          ]
        }
      ]
    },
    {
      slug: 'control-essentials',
      label: 'Control Essentials',
      blocks: [
        {
          kind: 'text',
          text:
            'Build a strong foundation in core controls concepts and testing approaches commonly used in Controls & ' +
            'Internal Audit work. This flight path introduces practical learning experiences designed to help you ' +
            'understand how controls are assessed, tested, and supported with appropriate evidence in project work.'
        },
        {
          kind: 'text',
          text: 'As you progress, you’ll engage with participant support materials and podcast episodes, including:'
        },
        {
          kind: 'links',
          items: [
            { label: 'Risk Assessment, Scoping, and What Matters Most', videoKey: 'risk-assessment-scoping' },
            { label: 'How to Prepare for a Walkthrough', videoKey: 'prepare-for-a-walkthrough' },
            { label: 'Testing Methods, and What Good Evidence Looks Like', videoKey: 'testing-methods-evidence' }
          ]
        },
        {
          kind: 'text',
          text: 'Additional virtual training opportunities are being developed—stay tuned for communications later this year.'
        }
      ]
    },
    {
      slug: 'business-process-risk-and-controls',
      label: 'Business Process Risk and Controls Learning Series',
      blocks: [
        {
          kind: 'text',
          text:
            'Develop foundational knowledge across key business process areas through a series of self-paced ' +
            'e-learning courses. Topics include Fixed Assets, HR & Payroll, Order to Cash, Financial Close & Reporting, ' +
            'Inventory, Procure to Pay, and Treasury.'
        },
        {
          kind: 'tiles',
          items: [
            soon('Fixed Assets'),
            soon('HR & Payroll'),
            soon('Order to Cash Process'),
            soon('Fin Close & Reporting'),
            soon('Treasury'),
            soon('Inventory'),
            soon('Procure to Pay')
          ]
        }
      ]
    },
    {
      slug: 'performance-support-tools',
      label: 'Performance Support Tools',
      blocks: [
        {
          kind: 'text',
          text:
            'Access practical resources that help reinforce learning when you need it most. This flight path is ' +
            'designed as an on-demand reference and refresh experience, making it easier to revisit key concepts, ' +
            'reinforce foundational knowledge, and apply what you’ve learned in the flow of work.'
        },
        {
          kind: 'tiles',
          items: [
            soon('Agile IA'),
            soon('Assertions'),
            soon('CCCER Framework'),
            soon('Closing Meeting'),
            soon('Effective Interviewing'),
            soon('Elements of Workpapers'),
            soon('Flowcharts'),
            soon('Professional Judgement'),
            soon('IIA Standards'),
            soon('Opening Meeting'),
            soon('Three Lines of Defense'),
            soon('Professional Skepticism'),
            soon('Sampling Methods'),
            soon('Tickmarks'),
            soon('Writing Test Plans')
          ]
        }
      ]
    }
  ]
};

export const ROLE_SPECIFIC: IContentPage = {
  path: ROUTES.roleSpecific,
  title: 'Role-Specific Flight Paths',
  intro:
    'Role-Specific Flight Paths help you build the skills, industry knowledge, and cross-functional awareness needed ' +
    'to grow in your Controls & Internal Audit role. Explore curated learning paths across Industry, Cross-Deployment, ' +
    'and AI to deepen your expertise, expand your perspective, and enhance your impact.',
  videoKey: 'role-specific-flight-paths',
  videoButtonLabel: 'Play the Role-Specific Flight Path Video',
  tabs: [
    {
      slug: '',
      label: 'Industry',
      blocks: [
        {
          kind: 'text',
          text:
            'The **Industry Institute** helps you build the knowledge and skills to engage with clients using language ' +
            'they understand and perspectives that matter to their business. Developing industry fluency will help you ' +
            'bring **IndustryAdvantage™** into your day-to-day interactions and deliver greater value in your role.'
        },
        {
          kind: 'box',
          legend: 'Start here:',
          button: soon('Explore the Industry Institute'),
          blocks: [
            {
              kind: 'text',
              text:
                'Begin by visiting the **Industry Institute** to explore resources that introduce Deloitte’s industry ' +
                'approach and help you build foundational knowledge. Recommended starting courses to get started, ' +
                'complete these two courses available on the Industry Institute page:'
            },
            {
              kind: 'bullets',
              items: ['**Introduction to IndustryAdvantage™**', '**Industry 101: Getting Started With Industry**']
            },
            {
              kind: 'text',
              text:
                'These courses provide a strong foundation in Deloitte’s industry perspective and prepare you to go ' +
                'deeper into industry-specific learning.'
            }
          ]
        },
        {
          kind: 'box',
          legend: 'As You Dive Deeper Into Industry:',
          button: soon('Explore Industry JumpStarts'),
          blocks: [
            {
              kind: 'text',
              text:
                'JumpStarts offer introductory, industry-specific learning to help you deepen your understanding and ' +
                'begin applying industry context in your work.'
            }
          ]
        }
      ]
    },
    {
      slug: 'cross-deployment',
      label: 'Cross-Deployment',
      blocks: [
        {
          kind: 'text',
          text:
            'The Cross-Deployment Guides help you understand how adjacent A&A offerings connect to your role in ' +
            'Controls & Internal Audit and where your skills may apply across different types of work. Cross-deployment ' +
            'builds awareness of how capabilities across A&A come together to serve clients and helps you recognize ' +
            'related development opportunities over time. The interactive PDF includes guides for Business Controls ' +
            'Advisory, Digital Controls, AI and Automation, Emerging Assurance, Internal Audit, IT Audit, ' +
            'Securitization, Sustainability, Technical Accounting & Reporting, and Third-Party Assurance.'
        },
        {
          kind: 'box',
          legend: 'Start here:',
          button: soon('Explore the A&A Cross-Deployment Guides'),
          blocks: [
            {
              kind: 'text',
              text:
                'Begin by opening the attached interactive PDF to explore the different deployment areas across A&A. ' +
                'The guide is designed to help you navigate available cross-deployment options and learn more about ' +
                'the focus, scope, and connections across each area.'
            },
            { kind: 'heading', text: 'How to navigate the guide' },
            {
              kind: 'text',
              text:
                'Use the table of contents in the interactive PDF to select a deployment area and jump directly to that ' +
                'section. Focus on the areas most relevant to your current role, interests, or assignments.'
            },
            { kind: 'heading', text: 'Completion recommendation' },
            {
              kind: 'text',
              text:
                'These guides are intended as a reference resource and are not expected to be completed in full. Review ' +
                'a Cross-Deployment Guide only if you are deployed to that market offering or if your team recommends ' +
                'it based on your role or assignment.'
            }
          ]
        },
        {
          kind: 'box',
          legend: 'As you explore further: Review guides as needed',
          blocks: [
            {
              kind: 'text',
              text:
                'Return to the Cross-Deployment Guides when you are staffed on new projects connected to one of these ' +
                'offerings or want to build context for a specific deployment experience.'
            }
          ]
        }
      ]
    },
    {
      slug: 'ai',
      label: 'AI',
      blocks: [
        {
          kind: 'text',
          text:
            'Looking to build new AI skills across AI Literacy & Awareness, Ethics, Compliance & Regulations, AI ' +
            'Delivery, and Sales & Pursuits? Explore AI Pathways curated by level within Assurance.'
        },
        {
          kind: 'box',
          legend: 'Start here:',
          button: soon('AI Learning Pathways'),
          blocks: [
            {
              kind: 'numbered',
              items: ['Toggle to “Assurance”', 'Select the pathway aligned to work you perform']
            }
          ]
        }
      ]
    }
  ]
};

/** Pages shown in the framed panel, by route path. */
export const CONTENT_PAGES: IContentPage[] = [TERMINAL_1, FOUNDATIONAL, ROLE_SPECIFIC];

export const TRACKER_TITLE: string = 'Download and Track Your Progress';
