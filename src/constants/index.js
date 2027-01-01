import { razorpay } from "../assets/images";
import {
    realtimeCodeEditorIcon,
    fileSharingAppIcon,
    moneyzoldIcon,
    careCarRentalIcon,
    dockerNodeAppIcon,
    codeGenieIcon,
    otCoreIcon,
    contact,
    express,
    github,
    javascript,
    linkedin,
    mongodb,
    motion,
    nextjs,
    nodejs,
    react,
    redux,
    tailwindcss,
    typescript,
    golang,
    docker,
    kubernets,
    aws
} from "../assets/icons";

// `tone` marks icons that were drawn for a light background.
//
// Measured against the card surface: Express is pure black at zero saturation,
// so it rendered at 1.14:1 contrast — present in the DOM and invisible on the
// page. Next.js is near-neutral and sat at 1.54:1.
//
// 'invert' only for neutral marks. AWS, Redux and Motion are equally dark but
// carry brand colour, and inverting a brand colour misrepresents it — those get
// 'lift', which raises brightness without touching hue. Everything at or above
// roughly 4:1 is left alone.
export const skills = [
    {
        imageUrl: express,
        name: "Express",
        tone: "invert",
        type: "Backend",
    },
    {
        imageUrl: javascript,
        name: "JavaScript",
        type: "Frontend",
    },
    {
        imageUrl: mongodb,
        name: "MongoDB",
        type: "Database",
    },
    {
        imageUrl: motion,
        name: "Motion",
        type: "Animation",
    },
    {
        imageUrl: nextjs,
        name: "Next.js",
        tone: "invert",
        type: "Frontend",
    },
    {
        imageUrl: nodejs,
        name: "Node.js",
        type: "Backend",
    },
    {
        imageUrl: react,
        name: "React",
        type: "Frontend",
    },
    {
        imageUrl: redux,
        name: "Redux",
        tone: "lift",
        type: "State Management",
    },
    {
        imageUrl: tailwindcss,
        name: "Tailwind CSS",
        type: "Frontend",
    },
    {
        imageUrl: typescript,
        name: "TypeScript",
        type: "Frontend",
    },
    {
        imageUrl: golang,
        name:"Go",
        type: "Backend",
    },
    {
        imageUrl: docker,
        name:"Docker",
        type: "Backend",
    },
    {
        imageUrl: kubernets,
        name:"Kubernetes",
        type: "Backend",
    },
    {
        imageUrl: aws,
        name:"AWS",
        tone: "lift",
        type: "Cloud",
    },
];


export const experiences = [
    // Two entries, not one: what an intern shipped, and what changed once the
    // role was full-time. One card with a single date range flattened the one
    // thing the dates make legible on their own.
    //
    // Outcomes and publicly known technology only. Internal tool names, ticket
    // numbers, system counts and pipeline architecture stay out: a portfolio
    // is indexed permanently, unlike a CV sent to a named recipient.
    //
    // Each point is `lead` then `text`: the result, then how. A reader
    // skimming the left edge of a list reads the first four words of each line
    // and nothing else, so the number goes there.
    //
    // `figure` is what is drawn beside the point (see ExperienceFigure): a
    // drawing by name where the claim has a shape, or a count set large where
    // it has only a number. It may use the figures in its own point and no
    // others, and it may not say more than the point does. "19×" is 5 years
    // over 95 days; "8" is the list it sits beside. A reduction is never a
    // number that runs upward, so "24h" is printed, not counted to. A count
    // may name `marks`: one shape per thing counted, drawn beside the number.
    {
        title: "Frontend Engineer",
        company_name: "Razorpay",
        icon: razorpay,
        iconBg: "#f3f4f6",
        date: "July 2025 - Present",
        points: [
            {
                lead: "A new report field: four or five days → one.",
                text: "Rebuilt report onboarding as a config-driven admin UI, which also took a new entity from six PRs to three. Reporting codeowner across the merchant and admin dashboards, and in four data-platform repositories.",
                figure: { kind: "days", caption: "days to add a field" },
            },
            {
                lead: "Report exports: 95 days → 5 years of history.",
                text: "Rolled annual reports out to 100% of India merchants behind feature-flag experiments.",
                figure: { kind: "history", caption: "19× the history" },
            },
            // The year's largest project. The deduplication gap is the point of
            // the bullet: shipping the cutover is activity, catching that before
            // it is not.
            {
                lead: "Razorpay's legacy change-data-capture sink replaced under live traffic.",
                text: "Spec, production shadow mode, then cutover. Caught a deduplication gap first: the new sink kept the newest change per destination row, where the one it replaced deduplicated per source table, so a whole row could be dropped.",
                figure: { kind: "cutover", caption: "shadow, then cutover" },
            },
            {
                lead: "90 reporting ETL DAGs moved to Airflow 3 with zero data gaps or duplicate writes.",
                text: "Five batches, verified DAG by DAG. Root-caused a class of Spark/EMR failures written off as flakiness (spot reclaim killing the output committer), then shipped the fleet fix.",
                figure: { kind: "dags", caption: "every DAG verified" },
            },
            // 61 of 108 failing in July; 87.5% passing on 443 tests by October,
            // and 90%+ since.
            {
                lead: "End-to-end pass rate: 36% → a sustained 90%+,",
                text: "while the suite grew from 108 tests to 443. The failures were 500s wrapped in HTTP 200s that the retry classifier never inspected. Then used the suite to gate a zero-incident redeploy across India, the US and Singapore.",
                figure: { kind: "passRate", caption: "end-to-end pass rate" },
            },
            {
                lead: "Mentored four engineers",
                text: "through PR process, canary-gated merges and API testing.",
                figure: { kind: "count", marks: "people", value: 4, caption: "engineers mentored" },
            },
            // Production code only.
            {
                lead: "Production code shipped in",
                text: "React, TypeScript, Go, PHP, Java, Scala, Spark and Terraform.",
                figure: { kind: "count", marks: "keys", value: 8, caption: "languages and tools" },
            },
        ],
    },
    {
        title: "Frontend Engineering Intern",
        company_name: "Razorpay",
        icon: razorpay,
        iconBg: "#f3f4f6",
        date: "July 2024 - July 2025",
        points: [
            {
                lead: "Embedded analytics, now live for ~15,000 merchants.",
                text: "Sole frontend engineer on it: a React micro-app scoping every query to the requesting merchant, shipped across three repositories.",
                figure: { kind: "count", marks: "thousands", before: "~", value: 15, after: "k", caption: "thousands of merchants" },
            },
            {
                lead: "Onboarding turnaround: weeks → 24 hours.",
                text: "Self-serve onboarding that replaced hand-raised PRs with a guided flow.",
                figure: { kind: "count", marks: "turnaround", value: "24h", caption: "turnaround, was weeks" },
            },
            // The product's name is left out.
            {
                lead: "The team's first attribution signal for its data-sync product:",
                text: "a tracked growth campaign built into the report emails behind a feature-flag experiment.",
                figure: { kind: "count", marks: "firstSignal", value: "1st", caption: "attribution signal for the team" },
            },
        ],
        // What the internship led to. Shown between this card and the one
        // above it, as the link between the two roles.
        ledTo: "Converted to a full-time Frontend Engineer in July 2025.",
    },
    // The Amazon ML Summer School sat here as a third job. It is a selective
    // course, not employment, and with the tabs gone it would have been on
    // screen three times at once — here, under Education and under
    // Achievements. It is under Education, once. See About.jsx.
];


// One source of truth for the resume. It was hardcoded in two places with two
// different file ids — the About page was serving the copy that CTA.jsx had
// explicitly commented out and replaced, so half the site handed out a stale CV.
//
// Drive's viewer, not its `uc?export=download` endpoint. That one pushes the
// file straight into the Downloads folder, so the recruiter's next move is to
// go find it — and the first thing they see of this CV is a system download
// prompt. The viewer opens it in the tab they are already in, still one click
// from downloading, and asks nothing of a signed-out visitor.
export const RESUME_URL =
    'https://drive.google.com/file/d/1HQLXSGKhlacfSghWZpHeRbGrJcDDLRLo/view';

export const socialLinks = [
    {
        name: 'Email',
        iconUrl: contact,
        link: 'mailto:yuvrajsinghnain03@gmail.com',
    },
    {
        name: 'GitHub',
        iconUrl: github,
        link: 'https://github.com/yuvrajinbhakti/',
    },
    {
        name: 'LinkedIn',
        iconUrl: linkedin,
        link: 'https://www.linkedin.com/in/yuvraj-singh-nain-76715921b/',
    }
];


export const projects = [
    {
        id: 1,
        iconUrl: realtimeCodeEditorIcon, 
        theme: 'btn-back-blue',
        name: 'Realtime Code Editor',
        // Written to the card, not to the page. The card clamps at three
        // lines, and the previous copy ran to five — so it cut at "load-tested
        // to 1,000 concurrent…" and threw away the turn, which is the only
        // part anyone would remember. The stack is named in the tags directly
        // beneath; the sentence gets to be the hook.
        description: 'It held 1,000 concurrent clients, and the sync code under them had no merge logic in it. The write-up is how I found out, and the fix.',
        source_code_link: 'https://github.com/yuvrajinbhakti/Real-Time-Collaborative-Code-Editor',
        demo_link: null, // Add demo link if available
        tags: ['React', 'Socket.io', 'Node.js', 'MongoDB', 'Real-time'],
        status: 'Completed',
        gradient: 'from-blue-500 to-cyan-500'
    },
    {
        id: 7,
        iconUrl: otCoreIcon,
        theme: 'btn-back-blue',
        name: 'ot-core',
        // The only entry here that other people can install, which is the
        // thing worth saying first.
        description: 'Published to npm. Property-tested until it stopped losing edits: 16% of concurrent pairs used to diverge.',
        source_code_link: 'https://github.com/yuvrajinbhakti/ot-core',
        demo_link: null,
        tags: ['JavaScript', 'Open Source', 'npm', 'Property Testing', 'Algorithms'],
        status: 'Published',
        gradient: 'from-blue-500 to-cyan-500'
    },
    {
        id: 2,
        iconUrl: fileSharingAppIcon, 
        theme: 'btn-back-green',
        name: 'File Sharing App',
        description: 'Encrypted storage and share links that expire on a schedule, so access ends instead of lasting forever.',
        source_code_link: 'https://github.com/yuvrajinbhakti/FileSharing',
        demo_link: null,
        tags: ['Node.js', 'Express', 'Multer', 'Security', 'File Upload'],
        status: 'Completed',
        gradient: 'from-green-500 to-emerald-500'
    },
    {
        id: 3,
        iconUrl: moneyzoldIcon, 
        theme: 'btn-back-yellow',
        name: 'MoneyZold, a CRED clone',
        description: 'The CRED interface rebuilt in Flutter: custom clip paths, neumorphic surfaces, faked network latency.',
        source_code_link: 'https://github.com/yuvrajinbhakti/MoneyZold_Flutter',
        demo_link: null,
        tags: ['Flutter', 'Dart', 'GetX', 'Mobile', 'UI'],
        status: 'Completed',
        gradient: 'from-yellow-500 to-orange-500'
    },
    {
        id: 4,
        iconUrl: careCarRentalIcon, 
        theme: 'btn-back-red',
        name: 'Care Car Rental Website',
        description: 'Full rebuild and relaunch of the Care car rental site, rewriting the booking flow around fewer steps and a clearer interface.',
        source_code_link: 'https://github.com/yuvrajinbhakti/Care-Car-Rental-Website',
        demo_link: null,
        // Checked against the repository rather than remembered. package.json
        // pins react 18.2, react-dom, react-router-dom 6.8 and react-scripts,
        // and the booking flow this description describes is react-datepicker;
        // the language split is JavaScript 65 kB and SCSS 40 kB against 1.4 kB
        // of HTML, which is just the Create React App shell.
        //
        // So "HTML, CSS, JavaScript" was not merely imprecise, it undersold the
        // project — it read as a static page when it is a routed React
        // application, which is the one thing on this card a reader would care
        // about. UI/UX went with it: every project here involves interface
        // work, so the tag separates nothing.
        tags: ['React', 'React Router', 'SCSS', 'Responsive'],
        status: 'Completed',
        gradient: 'from-red-500 to-pink-500'
    },
    {
        id: 5,
        iconUrl: dockerNodeAppIcon, 
        theme: 'btn-back-black',
        name: 'Dockerized Node.js Application',
        description: 'Containerised Node.js service with a published DockerHub image, so deploying it is a pull and a run rather than a setup guide.',
        source_code_link: 'https://github.com/yuvrajinbhakti/Hi-Docker-World',
        demo_link: null,
        tags: ['Docker', 'Node.js', 'DevOps', 'Containerization', 'CI/CD'],
        status: 'Completed',
        gradient: 'from-gray-700 to-gray-900'
    },
    {
        id: 6,
        iconUrl: codeGenieIcon, 
        theme: 'btn-back-purple',
        name: 'CodeGenie',
        description: 'Python code generator that scaffolds functions, classes, exceptions and ML/NLP components as PEP 8-compliant code.',
        source_code_link: 'https://github.com/yuvrajinbhakti/code_genie_automatic_code_generator',
        demo_link: null,
        tags: ['Python', 'Code Generation', 'AI', 'Automation', 'Machine Learning'],
        status: 'Completed',
        gradient: 'from-purple-500 to-indigo-500'
    }
];
