import { HomeIcon, NotebookIcon } from "lucide-react";

import { Icons } from "@/components/icons";

export const DATA = {
  avatarUrl: "/vedantpfp.webp",
  contact: {
    email: "vedantanand.in@gmail.com",
    social: {
      DailyDev: {
        icon: Icons.dailydev,
        name: "Daily.Dev",
        navbar: true,
        url: "https://dly.to/jLsiMBOoTBk",
      },
      GitHub: {
        icon: Icons.github,
        name: "GitHub",
        navbar: true,
        url: "https://github.com/vedantanand17",
      },
      LinkedIn: {
        icon: Icons.linkedin,
        name: "LinkedIn",
        navbar: true,
        url: "https://linkedin.com/in/vedantanand17",
      },
      X: {
        icon: Icons.x,
        name: "X",
        navbar: true,
        url: "https://x.com/vedantsx",
      },
      email: {
        icon: Icons.email,
        name: "Send Email",
        navbar: false,
        url: "#",
      },
    },
    tel: "+917901982476",
  },
  contributions: {
    title: "x402 protocol contributions",
    href: "https://github.com/x402-foundation/x402/pulls?q=is%3Apr+author%3AVedantAnand17+is%3Amerged",
    dates: "December 2025 – September 2026",
    description:
      "Role: Contributor. Four merged pull requests to x402, the open protocol for paying over HTTP.",
    // Problems and fixes summarize each pull request's own description.
    pullRequests: [
      {
        number: 3051,
        href: "https://github.com/x402-foundation/x402/pull/3051",
        title: "Unregistered scheme guard",
        area: "TypeScript",
        merged: "2026-09-01",
        problem:
          "A server with no payment scheme registered asked for payment but offered no way to pay.",
        fix: "It now throws a clear configuration error. I updated tests across Express, Fastify, Hono, and Next.",
      },
      {
        number: 2344,
        href: "https://github.com/x402-foundation/x402/pull/2344",
        title: "EIP-2612 permit tests",
        area: "Python",
        merged: "2026-05-26",
        problem:
          "The function that signs gas-sponsoring permits had no direct unit tests.",
        fix: "Five tests now check the signing domain, nonce, message fields, and spender.",
      },
      {
        number: 2278,
        href: "https://github.com/x402-foundation/x402/pull/2278",
        title: "ERC-20 gas constants",
        area: "Python",
        merged: "2026-05-13",
        problem: "Default gas fees were hardcoded numbers in the client.",
        fix: "Named constants now match the TypeScript SDK, with the first unit tests for approval signing.",
      },
      {
        number: 731,
        href: "https://github.com/x402-foundation/x402/pull/731",
        title: "Extensions docs",
        area: "Documentation",
        merged: "2025-12-09",
        problem: "The extensions package had minimal documentation.",
        fix: "I added examples for each HTTP method, an API reference, and troubleshooting.",
      },
    ],
  },
  description:
    "Founder of Bags, x402 contributor and maintainer. I build payment infrastructure for AI agents with TypeScript and Solidity.",
  education: [
    {
      school: "Thapar Institute of Engineering and Technology",
      href: "https://thapar.edu",
      degree:
        "Bachelor's in Engineering (B.E.) in Electrical and Computer Engineering",
      logoUrl: "/thapar.webp",
      altText:
        "Thapar Institute of Engineering and Technology logo - university",
      start: "2023",
      end: "2027",
    },
  ],
  hackathons: [
    {
      title: "ETHGlobal Mumbai 2026",
      result: "Uniswap and Arc Studio prizes",
      project: "GTMmaxing",
      won: true,
      dates: "5–7 November 2026",
      location: "Mumbai, India",
      description:
        "Won the Uniswap Foundation's Build with Uniswap prize and Arc Studio's Continuity Track with GTMmaxing, one account and credit balance for GTM tools that people and AI agents share. At the event we added agent payments through Uniswap, an ENS-based kill switch, and USDC checkout on Arc.",
      image: "/ethglobal.png",
      links: [
        {
          title: "Showcase",
          href: "https://ethglobal.com/showcase/gtmmaxing-com-b61fq",
        },
        {
          title: "Website",
          href: "https://gtmmaxing.com/",
        },
      ],
    },
    {
      title: "ETH HackMoney 2026",
      result: "ENS track winner",
      project: "nyx",
      won: true,
      dates: "12 February 2026",
      location: "Remote",
      description:
        "Won the ENS - Integrate ENS track with nyx, a fair launchpad using Uniswap V4 Continuous Clearing Auctions (CCA) and ENS for every token. Built permissionless token creation, fair launch, and liquidity bootstrapping in one flow, with agentic AI integration and ENS names for launched tokens and verified badges.",
      image: "/ethglobal.png",
      links: [
        {
          title: "Website",
          href: "https://ethglobal.com/showcase/nyx-byzxt",
        },
      ],
    },
    {
      title: "x402 Build Onchain",
      result: "Winner",
      won: true,
      dates: "13 January 2026",
      location: "Remote",
      description:
        "Won the x402 Build Onchain hackathon organized by Founders Inc.",
      image: "/x402.png",
      links: [],
    },
    {
      title: "Smart India Hackathon",
      result: "Waitlisted for the finals",
      won: false,
      dates: "12–13 December 2024",
      location: "Bhubaneswar, Odisha",
      description:
        "Shortlisted in the college round and waitlisted for the finals. Built a tool to trace cryptocurrency transactions and identify fund recipients.",
      image: "/sih.webp",
      links: [],
    },
    {
      title: "Syrinx",
      result: "CTF winner",
      won: true,
      dates: "25–26 July 2024",
      location: "Remote",
      description: "Won the CTF by solving several cybersecurity challenges.",
      image: "/syrinx.webp",
      links: [],
    },
    {
      title: "HackOWASP Intra",
      won: false,
      dates: "13–14 July 2024",
      location: "Remote",
      description:
        "Built a web application with TIET college information and study resources.",
      image: "/hacko.webp",
      logoLightBg: true,
      links: [],
    },
    {
      title: "Hacklipse",
      result: "Winner",
      won: true,
      dates: "6–7 April 2024",
      location: "TIET, Patiala",
      description:
        "Won this hackathon by making a web app that predicts the chance of winning a hackathon by using your idea as a parameter.",
      image: "/hacklipse.webp",
      links: [],
    },
    {
      title: "HackTU 6.0",
      won: false,
      dates: "7–9 February 2024",
      location: "TIET, Patiala",
      description:
        "Made an app that helps students to find the best study material, scholarships for their courses.",
      image: "/hacktu.webp",
      links: [],
    },
  ],
  initials: "VA",
  location: "Punjab, India",
  locationLink: "https://www.google.com/maps/place/patiala",
  name: "Vedant Anand",
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: NotebookIcon, label: "Blog" },
  ],
  projects: [
    {
      title: "Bags - pay-per-call APIs for AI agents",
      hue: 255,
      href: "https://www.getbags.app/",
      dates: "February 2026 – Present",
      active: true,
      description:
        "Role: Founder. Built x402 payment APIs for AI agents with USDC verification, payment records, and tax invoices. Supported by Founders Inc., Canopy, and Superteam.",
      technologies: [
        "x402",
        "Agentic Commerce",
        "Stablecoin Payments",
        "USDC",
        "Next.js",
        "TypeScript",
        "Compliance",
      ],
      links: [
        {
          type: "Website",
          href: "https://www.getbags.app/",
          icon: <Icons.globe className="size-4" />,
        },
      ],
      image: "/baglanding.png",
    },
    {
      title: "GTMmaxing - GTM tools for AI agents",
      hue: 210,
      href: "https://gtmmaxing.com/",
      dates: "September 2026 – Present",
      active: true,
      description:
        "Role: Founder. One credit balance for go-to-market tools, used in the browser or by AI agents over MCP. A Bags product that won two prizes at ETHGlobal Mumbai 2026.",
      technologies: [
        "MCP",
        "x402",
        "Cloudflare Workers",
        "Astro",
        "React",
        "TypeScript",
      ],
      links: [
        {
          type: "Website",
          href: "https://gtmmaxing.com/",
          icon: <Icons.globe className="size-4" />,
        },
      ],
      image: "/gtmmaxing.png",
    },
    {
      title: "AgentPay",
      hue: 155,
      href: "https://agentpay.vedant-dev.com/",
      dates: "November 2025 – December 2025",
      active: true,
      description:
        "Role: Builder. Prototyped an agent that pays for sentiment analysis and trading signals per API request with USDC over x402. This project led to Bags.",
      technologies: [
        "x402",
        "Agentic Payments",
        "USDC",
        "Next.js",
        "TypeScript",
        "TailwindCSS",
        "AI",
        "Shadcn UI",
        "DeFi",
      ],
      links: [
        {
          type: "Website",
          href: "https://agentpay.vedant-dev.com/",
          icon: <Icons.globe className="size-4" />,
        },
        {
          type: "Source",
          href: "https://github.com/VedantAnand17/AgentPay/",
          icon: <Icons.github className="size-4" />,
        },
      ],
      image: "/AgentPay.png",
    },
    {
      title: "Timelock Protocol",
      hue: 300,
      href: "https://timelock.trade",
      dates: "June 2025 – February 2026",
      active: true,
      description:
        "Role: Founding engineer. Built the Next.js landing page and Solidity contracts for DeFi options. Completed in February 2026; the source covers the landing page.",
      technologies: [
        "Next.js",
        "TypeScript",
        "TailwindCSS",
        "Framer Motion",
        "DeFi",
        "Blockchain",
        "Shadcn UI",
      ],
      links: [
        {
          type: "Website",
          href: "https://timelock.trade",
          icon: <Icons.globe className="size-4" />,
        },
        {
          type: "Source",
          href: "https://github.com/VedantAnand17/timelock-landing",
          icon: <Icons.github className="size-4" />,
        },
      ],
      image: "/timelock-landing-new.png",
    },
    {
      title: "VeriDoc",
      hue: 60,
      href: "https://veri-doc.vercel.app/",
      dates: "May 2025 – Present",
      active: true,
      description:
        "Role: Founder & Engineer. Building a document verification application using zero-knowledge proofs and Solidity. The source link provides the contracts.",
      technologies: [
        "Next.js",
        "TypeScript",
        "Zero-Knowledge Proofs",
        "Blockchain",
        "Solidity",
        "TailwindCSS",
        "Shadcn UI",
      ],
      links: [
        {
          type: "Website",
          href: "https://veri-doc.vercel.app/",
          icon: <Icons.globe className="size-4" />,
        },
        {
          type: "Source",
          href: "https://github.com/VedantAnand17/Original-Docs-contracts",
          icon: <Icons.github className="size-4" />,
        },
      ],
      image: "/veridoc.png",
    },
  ],
  toolkit: [
    {
      group: "Payments",
      skills: ["x402", "Agentic Payments", "Stablecoin Payments (USDC)"],
    },
    {
      group: "Contracts",
      skills: ["Solidity", "Foundry", "Zero-Knowledge Proofs"],
    },
    { group: "Web", skills: ["TypeScript", "React", "Next.js", "Node.js"] },
    { group: "Systems", skills: ["Rust", "C++", "C"] },
    { group: "Tools", skills: ["Docker", "Git & GitHub"] },
  ],
  summary:
    "I'm Vedant Anand, founder of [Bags](https://www.getbags.app/) and an x402 contributor and maintainer. I build agentic commerce infrastructure: payment APIs that let AI agents pay per request in USDC. My work spans full-stack TypeScript and Solidity smart contracts.\n\nI won the Uniswap Foundation and Arc Studio prizes at ETHGlobal Mumbai 2026. I mentored OWASP BLT contributors in Google Summer of Code 2026. I study Electrical and Computer Engineering at Thapar Institute and expect to graduate in 2027.",
  featuredPost: {
    date: "2026-11-08",
    // Quoted from the post.
    excerpt:
      "50+ Unslept hours, pitching @ETHGlobal members, participants, sponsors, taking feedbacks",
    title: "Won at ETHGlobal Mumbai",
    url: "https://x.com/vedantsx/status/2119469968970625032",
  },
  url: "https://www.vedant-dev.com",
  work: [
    {
      company: "Google Summer of Code",
      href: "https://summerofcode.withgoogle.com/",
      badges: [],
      location: "Remote",
      title: "Mentor",
      logoUrl: "/gsoc.png",
      altText: "Google Summer of Code logo - Mentor @OWASP-BLT",
      start: "February 2026",
      end: "August 2026",
      description:
        "Mentored contributors for OWASP-BLT during Google Summer of Code, supporting open source development and guiding participants through the program.",
    },
    {
      company: "Bags",
      href: "https://getbags.app",
      badges: ["x402"],
      title: "Founder",
      logoUrl: "/baglogo.png",
      altText: "Bags logo - agentic commerce and x402 payments platform",
      start: "February 2026",
      end: "Present",
      description:
        "Founded Bags and built infrastructure for payment APIs over x402. Bags is supported by Founders Inc., Canopy, and Superteam.",
    },
    {
      company: "Canopy by Founders Inc.",
      href: "https://founders.inc/canopy",
      badges: [],
      title: "Accepted, Canopy Online",
      logoUrl: "/foundersinc.png",
      altText: "Founders Inc. logo - Canopy builder program",
      start: "April 2026",
      description:
        "Selected for Canopy, a five-week program for builders run by Founders Inc.",
      source: {
        title: "Acceptance post on X",
        href: "https://x.com/Vedantsx/status/2043031296813994154",
      },
    },
    {
      company: "Timelock Protocol",
      href: "https://timelock.trade",
      badges: ["DeFi"],
      title: "Founding Engineer",
      logoUrl: "/timelock.jpg",
      altText: "Timelock Protocol logo - DeFi options trading platform",
      start: "June 2025",
      end: "February 2026",
      description: "Developed Solidity contracts for a DeFi options protocol.",
    },
    {
      company: "VeriDoc",
      href: "https://veri-doc.vercel.app/",
      badges: [],
      title: "Founder & Engineer",
      logoUrl: "/veri-doc.webp",
      altText: "VeriDoc logo - decentralized document verification platform",
      start: "May 2025",
      end: "Present",
      description:
        "Building a document verification application using zero-knowledge proofs and Solidity.",
    },
    {
      company: "OWASP (TIET Society)",
      href: "#",
      badges: [],
      location: "TIET, Patiala",
      title: "Joint Secretary",
      logoUrl: "/owasp.webp",
      altText: "OWASP TIET Society logo - cybersecurity organization",
      start: "November 2023",
      end: "Present",
      description:
        "Organize workshops, webinars, and technical events as Joint Secretary.",
    },
    {
      company: "Mavik Labs",
      href: "https://www.maviklabs.com/",
      badges: [],
      location: "Remote",
      title: "Full Stack Blockchain Developer",
      logoUrl: "/maviklabs_logo.webp",
      altText: "Mavik Labs logo - blockchain development company",
      start: "October 2024",
      end: "October 2025",
      description:
        "Built prototype applications and a website with Next.js, TypeScript, Docker, and Go.",
    },
    {
      company: "Thapar Institute of Engineering and Technology",
      href: "https://thapar.edu/",
      badges: [],
      location: "Patiala, Punjab",
      title: "Research Intern",
      logoUrl: "/thapar.webp",
      altText:
        "Thapar Institute of Engineering and Technology logo - university",
      start: "June 2024",
      end: "December 2024",
      description:
        "I conducted research on different YOLO models for detecting badminton shuttles, analyzing and comparing their metrics to determine the best model for enhancing sports applications.",
    },
    {
      company: "Winter of Blockchain",
      href: "",
      badges: [],
      location: "Remote",
      title: "Project Admin",
      logoUrl: "/wob.webp",
      altText: "Winter of Blockchain logo - web3 development program",
      start: "August 2024",
      end: "November 2024",
      description:
        "Managed my project in Winter of Blockchain and guided contributors.",
    },
  ],
};
