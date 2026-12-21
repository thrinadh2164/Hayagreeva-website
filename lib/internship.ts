// Shared by the /internship page and its API routes, so the price shown is the price charged.
export const INTERNSHIP_FEE_INR = 3999

export const PROGRAM_CATEGORIES = [
    { id: 'all', label: 'All Programs' },
    { id: 'web', label: 'Web & Mobile' },
    { id: 'ai', label: 'AI & Machine Learning' },
    { id: 'data', label: 'Data & SQL' },
    { id: 'hardware', label: 'Hardware & VLSI' },
    { id: 'engineering', label: 'Engineering & EV' },
    { id: 'growth', label: 'Digital Marketing' },
] as const

export type ProgramCategory = Exclude<(typeof PROGRAM_CATEGORIES)[number]['id'], 'all'>

export interface Program {
    title: string
    category: ProgramCategory
    tag: string
    description: string
}

export const PROGRAMS: Program[] = [
    { title: 'Web Development', category: 'web', tag: 'Full Stack', description: 'Build modern web applications end to end: front end, back end, APIs and deployment.' },
    { title: 'Mobile App Development', category: 'web', tag: 'iOS & Android', description: 'Design, build and ship functional mobile apps for real-world use cases.' },
    { title: 'Front-End Development', category: 'web', tag: 'UI Engineering', description: 'Create responsive, interactive interfaces with modern frameworks and clean UI patterns.' },
    { title: 'Machine Learning with Python', category: 'ai', tag: 'Algorithms', description: 'Learn core machine learning concepts and implement models in Python on real datasets.' },
    { title: 'Generative AI & LLM Applications', category: 'ai', tag: 'LLMs & RAG', description: 'Work with large language models, prompt engineering and retrieval-augmented generation.' },
    { title: 'Agentic AI & Automation', category: 'ai', tag: 'Autonomous Workflows', description: 'Build AI agents and tool-calling workflows that automate multi-step tasks.' },
    { title: 'AI Chatbot Development', category: 'ai', tag: 'Conversational AI', description: 'Design and deploy chatbots for support, sales and operations use cases.' },
    { title: 'Data Analytics & Visualization', category: 'data', tag: 'Dashboards & Insights', description: 'Turn raw datasets into clear insights, interactive dashboards and reports.' },
    { title: 'Database Management & SQL', category: 'data', tag: 'Relational & NoSQL', description: 'Master schema design, SQL queries, indexing and query optimisation.' },
    { title: 'Embedded C', category: 'hardware', tag: 'Microcontrollers', description: 'Program microcontrollers and write the firmware behind embedded and IoT systems.' },
    { title: 'PCB Design', category: 'hardware', tag: 'CAD / Routing', description: 'Go from schematic to routed board: layout, signal integrity and fabrication basics.' },
    { title: 'VLSI', category: 'hardware', tag: 'Verilog / ASIC', description: 'Learn HDL design, digital synthesis and verification for chip design.' },
    { title: 'EV Design', category: 'engineering', tag: 'E-Mobility', description: 'Explore powertrains, battery sizing and thermal management in electric vehicles.' },
    { title: 'SolidWorks Product Design', category: 'engineering', tag: 'CAD / 3D', description: 'Build practical skills in parametric 3D modelling, assemblies and drafting.' },
    { title: 'Digital Marketing & Analytics', category: 'growth', tag: 'Growth Marketing', description: 'Plan multi-channel campaigns, measure performance and grow an audience.' },
]

export const PROGRAM_TITLES = PROGRAMS.map((p) => p.title)

// VTU degrees run eight semesters; "Graduated" covers recent pass-outs.
export const SEMESTERS = [
    '1st Semester',
    '2nd Semester',
    '3rd Semester',
    '4th Semester',
    '5th Semester',
    '6th Semester',
    '7th Semester',
    '8th Semester',
    'Graduated',
]

export const FEE_INCLUDES = [
    'Live mentor guidance & project reviews',
    'Real-world capstone project',
    'Verified internship certificate',
    'Career-readiness guidance (resume & interviews)',
]
