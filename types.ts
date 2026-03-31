
export type UserRole = 'STUDENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  collegeId?: string;
  avatar?: string;
  phone?: string;
  district?: string;
}

export interface CourseInfo {
  name: string;
  fee: number;
  image?: string;
}

export interface College {
  id: string;
  name: string;
  state: string;
  district: string;
  image: string;
  courses: CourseInfo[];
  totalSeats: number;
  availableSeats: number;
}

export interface SubjectScore {
  name: string;
  score: number;
}

export interface GradeData {
  subjects: SubjectScore[];
  total: number;
  average: number;
  percentage: number;
  schoolName: string;
  marksheetFile?: string;
}

export interface Application {
  id: string;
  userId: string;
  userName: string;
  collegeId: string;
  collegeName: string;
  course: string;
  priority?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  paymentStatus: 'UNPAID' | 'PAID' | 'PROCESSING';
  amount: number;
  date: string;
  marks10th: GradeData;
  marks12th: GradeData;
}

export type ScholarshipType = 'MERIT' | 'SPORTS' | 'MINORITY' | 'NEED-BASED' | 'GENERAL';

export interface Scholarship {
  id: string;
  title: string;
  type: ScholarshipType;
  eligibility: string;
  amount: number;
  deadline: string;
}

export interface Bank {
  id: string;
  name: string;
  interestRate: number;
  maxAmount: number;
  logo: string;
}
