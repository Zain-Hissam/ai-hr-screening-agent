export interface JobVacancy {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requiredSkills: string[];
}

export const JOB_VACANCIES: JobVacancy[] = [
  {
    id: "frontend-engineer",
    title: "Frontend Engineer",
    department: "Engineering",
    location: "Remote / Hybrid",
    type: "Full-time",
    description:
      "We are looking for a Frontend Engineer experienced in React, Next.js (App Router), TypeScript, and Tailwind CSS to build responsive, accessible web applications.",
    requiredSkills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "REST APIs", "Git"],
  },
  {
    id: "backend-engineer",
    title: "Backend Engineer",
    department: "Engineering",
    location: "Remote / Hybrid",
    type: "Full-time",
    description:
      "We are seeking a Backend Engineer skilled in Node.js, PostgreSQL/Supabase, API design, authentication, and cloud deployments.",
    requiredSkills: ["Node.js", "PostgreSQL", "Supabase", "TypeScript", "REST/GraphQL", "Docker"],
  },
  {
    id: "ai-ml-engineer",
    title: "AI / ML Engineer",
    department: "AI & Data",
    location: "Remote",
    type: "Full-time",
    description:
      "Join our AI team to build LLM-powered applications, RAG pipelines, prompt engineering, and evaluation workflows using Gemini, OpenAI, or Python.",
    requiredSkills: ["Python", "LLMs", "Gemini API", "Prompt Engineering", "RAG", "TypeScript"],
  },
  {
    id: "product-designer",
    title: "Product Designer (UI/UX)",
    department: "Design",
    location: "Hybrid",
    type: "Full-time",
    description:
      "Design intuitive, modern user interfaces and design systems using Figma, prototyping tools, and close collaboration with engineering.",
    requiredSkills: ["Figma", "UI/UX Design", "Design Systems", "Prototyping", "User Research"],
  },
];

export function getJobById(id: string): JobVacancy | undefined {
  return JOB_VACANCIES.find((job) => job.id === id || job.title === id);
}
