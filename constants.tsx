
import { Scholarship, Bank } from './types';

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: 's1',
    title: 'Post-Matric Scholarship',
    type: 'MINORITY',
    eligibility: 'Minority students with income < 2LPA',
    amount: 50000,
    deadline: '2024-12-31',
  },
  {
    id: 's2',
    title: 'Inspire Scholarship',
    type: 'MERIT',
    eligibility: 'Top 1% in Class 12th exams',
    amount: 80000,
    deadline: '2024-11-15',
  },
  {
    id: 's3',
    title: 'Khelo India Sports Grant',
    type: 'SPORTS',
    eligibility: 'National level medalists',
    amount: 120000,
    deadline: '2024-10-30',
  },
  {
    id: 's4',
    title: 'Central Sector Scheme',
    type: 'GENERAL',
    eligibility: 'Above 80th percentile in relevant board',
    amount: 20000,
    deadline: '2024-12-15',
  }
];

export const BANKS: Bank[] = [
  {
    id: 'b1',
    name: 'State Bank of India (SBI)',
    interestRate: 8.5,
    maxAmount: 2000000,
    logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/58/State_Bank_of_India_logo.svg/1024px-State_Bank_of_India_logo.svg.png'
  },
  {
    id: 'b2',
    name: 'HDFC Bank',
    interestRate: 9.2,
    maxAmount: 1500000,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/HDFC_Bank_Logo.svg/1024px-HDFC_Bank_Logo.svg.png'
  },
  {
    id: 'b3',
    name: 'Punjab National Bank (PNB)',
    interestRate: 8.7,
    maxAmount: 1000000,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Punjab_National_Bank_Logo.svg/1024px-Punjab_National_Bank_Logo.svg.png'
  },
  {
    id: 'b4',
    name: 'ICICI Bank',
    interestRate: 9.5,
    maxAmount: 2500000,
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/ICICI_Bank_Logo.svg/1024px-ICICI_Bank_Logo.svg.png'
  }
];
