export type Category = 'Probability / Statistics / Machine Learning' | 'Mathematics' | 'Physics';

export const categories: Category[] = [
  'Probability / Statistics / Machine Learning',
  'Mathematics',
  'Physics',
];

export type Textbook = {
  slug: string;
  title: string;
  author: string;
  category: Category;
  preview?: 'figure' | 'animation';
  coverDescription: string;
  description: string;
};

export const textbooks: Textbook[] = [
  {
    slug: 'strang-differential-equations-linear-algebra',
    preview: 'animation',
    title: 'Differential Equations and Linear Algebra',
    author: 'Gilbert Strang',
    category: 'Mathematics',
    coverDescription: 'Full solutions and visualizations for Gilbert Strang\'s Differential Equations and Linear Algebra.',
    description: 'Full solutions and visualizations for Gilbert Strang\'s Differential Equations and Linear Algebra.',
  },
  {
    slug: 'strang-linear-algebra-and-learning-from-data',
    preview: 'figure',
    title: 'Linear Algebra and Learning from Data',
    author: 'Gilbert Strang',
    category: 'Probability / Statistics / Machine Learning',
    coverDescription: 'Solutions for Gilbert Strang\'s Linear Algebra and Learning from Data.',
    description: 'Solutions for Gilbert Strang\'s Linear Algebra and Learning from Data.',
  },
  {
    slug: 'haberman-applied-partial-differential-equations',
    preview: 'figure',
    title: 'Applied Partial Differential Equations',
    author: 'Richard Haberman',
    category: 'Mathematics',
    coverDescription: 'Solutions for Richard Haberman\'s Applied Partial Differential Equations.',
    description: 'Solutions for Richard Haberman\'s Applied Partial Differential Equations.',
  },
  {
    slug: 'wasserman-all-of-statistics',
    preview: 'figure',
    title: 'All of Statistics',
    author: 'Larry Wasserman',
    category: 'Probability / Statistics / Machine Learning',
    coverDescription: 'Solutions with Python simulations for Larry Wasserman\'s All of Statistics.',
    description: 'Solutions with Python simulations for Larry Wasserman\'s All of Statistics: A Concise Course in Statistical Inference.',
  },
  {
    slug: 'meyer-introductory-probability-and-statistical-applications',
    preview: 'figure',
    title: 'Introductory Probability and Statistical Applications',
    author: 'Paul L. Meyer',
    category: 'Probability / Statistics / Machine Learning',
    coverDescription: 'Full solutions for Paul L. Meyer\'s Introductory Probability and Statistical Applications, 2nd edition.',
    description: 'Full solutions for Paul L. Meyer\'s Introductory Probability and Statistical Applications, 2nd edition.',
  },
  {
    slug: 'griffiths-introduction-to-electrodynamics',
    preview: 'figure',
    title: 'Introduction to Electrodynamics',
    author: 'David J. Griffiths',
    category: 'Physics',
    coverDescription: 'Solutions for David J. Griffiths\' Introduction to Electrodynamics.',
    description: 'Solutions for David J. Griffiths\' Introduction to Electrodynamics.',
  },
  {
    slug: 'griffiths-introduction-to-quantum-mechanics',
    preview: 'figure',
    title: 'Introduction to Quantum Mechanics',
    author: 'David J. Griffiths',
    category: 'Physics',
    coverDescription: 'Solutions for David J. Griffiths\' Introduction to Quantum Mechanics, 2nd edition.',
    description: 'Solutions for David J. Griffiths\' Introduction to Quantum Mechanics, 2nd edition.',
  },
  {
    slug: 'kundu-cohen-dowling-fluid-mechanics',
    preview: 'animation',
    title: 'Fluid Mechanics',
    author: 'Pijush K. Kundu, Ira M. Cohen, and David R. Dowling',
    category: 'Physics',
    coverDescription: 'Solutions for Fluid Mechanics, 6th edition, by Kundu, Cohen, and Dowling.',
    description: 'Solutions for Fluid Mechanics, 6th edition, by Kundu, Cohen, and Dowling.',
  },
];

export function getTextbook(slug: string): Textbook | undefined {
  return textbooks.find((b) => b.slug === slug);
}
