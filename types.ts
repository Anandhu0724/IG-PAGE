export interface LinkItem {
  id: string;
  title: string;
  url: string;
  description?: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  imageUrl?: string;
  linkedInUrl?: string;
}

export interface OfficeHour {
  id: string;
  day: string;
  time: string;
  mentorName: string;
  link?: string;
}

export enum IGSection {
  ABOUT = 'About',
  PREREQUISITES = 'Prerequisites',
  CAREERS = 'Career Opportunities',
  FOUNDATION = 'Foundation Deck',
  BLOGS = 'Top Blogs',
  PEOPLE = 'People to Follow',
  TEAM = 'Leads & Mentors',
  OFFICE_HOURS = 'Office Hours'
}

export interface IGData {
  name: string;
  description: string;
  mission: string;
  vision: string;
  prerequisites: string[];
  careers: string[];
  foundationDeckUrl: string;
  blogs: LinkItem[];
  peopleToFollow: Person[];
  team: Person[];
  officeHours: OfficeHour[];
}
