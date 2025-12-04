import { IGData } from './types';

export const INITIAL_DATA: IGData = {
  name: "Web Development",
  description: "Dive into the world of Full Stack Web Development. Learn to build scalable applications, master frontend frameworks, and conquer backend logic.",
  mission: "To empower students with industry-relevant web development skills through peer learning and project-based approaches.",
  vision: "A community where every member is capable of deploying production-grade web applications.",
  prerequisites: [
    "Basic understanding of HTML & CSS",
    "Familiarity with JavaScript syntax",
    "Git & GitHub basics"
  ],
  careers: [
    "Frontend Engineer",
    "Backend Developer",
    "Full Stack Developer",
    "DevOps Engineer",
    "UI/UX Implementation Specialist"
  ],
  foundationDeckUrl: "https://docs.google.com/presentation/d/your-deck-id",
  blogs: [
    {
      id: "b1",
      title: "React vs Vue: 2024 Edition",
      url: "https://dev.to/example",
      description: "A comprehensive comparison of modern frontend frameworks."
    },
    {
      id: "b2",
      title: "Understanding The Event Loop",
      url: "https://medium.com/example",
      description: "Deep dive into JS runtime architecture."
    }
  ],
  peopleToFollow: [
    {
      id: "p1",
      name: "Dan Abramov",
      role: "React Core Team",
      linkedInUrl: "https://twitter.com/dan_abramov"
    },
    {
      id: "p2",
      name: "Kent C. Dodds",
      role: "Educator",
      linkedInUrl: "https://kentcdodds.com"
    }
  ],
  team: [
    {
      id: "t1",
      name: "Alex Johnson",
      role: "IG Lead",
      imageUrl: "https://picsum.photos/200/200?random=1"
    },
    {
      id: "t2",
      name: "Sarah Lee",
      role: "Mentor",
      imageUrl: "https://picsum.photos/200/200?random=2"
    }
  ],
  officeHours: [
    {
      id: "oh1",
      day: "Wednesday",
      time: "19:00 - 20:00 IST",
      mentorName: "Alex Johnson",
      link: "https://meet.google.com/abc-defg-hij"
    }
  ]
};
