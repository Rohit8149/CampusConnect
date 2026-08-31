const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Post = require('./models/Post');
const Connection = require('./models/Connection');
const Message = require('./models/Message');
const Job = require('./models/Job');

const MONGO_URI = process.env.MONGO_URI;

const DEMO_PASSWORD = 'campus123';

const usersData = [
  {
    name: 'Rohit Thatikonda', email: 'rohitthatikonda@gmail.com',
    title: 'Full Stack Developer | MERN Stack | Building CampusConnect',
    school: 'VIT University', location: 'Vellore, India',
    about: 'Passionate developer building student-first platforms. Love React, Node.js, and turning ideas into products people actually use.',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80',
    skills: ['React', 'Node.js', 'MongoDB', 'Express', 'TypeScript', 'Docker', 'AWS'],
    experience: [{ title: 'Full Stack Developer', company: 'CampusConnect', duration: '2025 - Present' }],
    education: [{ school: 'VIT University', degree: 'B.Tech in Computer Science', year: '2022 - 2026' }],
    connections: 58, profileViews: 230,
  },
  {
    name: 'Alex Rivera', email: 'alex.rivera@mit.edu',
    title: 'Computer Science & AI Major | Google STEP Intern',
    school: 'MIT', location: 'Cambridge, MA',
    about: 'Passionate CS senior at MIT specializing in distributed systems, full-stack React architecture, and cloud infra. Winner of HackMIT 2025.',
    avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80',
    skills: ['React', 'Node.js', 'Python', 'TypeScript', 'Docker', 'GraphQL', 'System Design'],
    experience: [{ title: 'Software Engineering Intern', company: 'Google', duration: 'Summer 2025' }],
    education: [{ school: 'MIT', degree: 'B.S. Computer Science & Engineering', year: '2022 - 2026' }],
    connections: 42, profileViews: 184,
  },
  {
    name: 'Sophia Chen', email: 'sophia.chen@stanford.edu',
    title: 'AI & Machine Learning Researcher | Stanford NLP Lab',
    school: 'Stanford University', location: 'Palo Alto, CA',
    about: 'Research assistant working on Large Language Models, PyTorch optimization, and computer vision for healthcare analytics.',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80',
    skills: ['PyTorch', 'Python', 'TensorFlow', 'NLP', 'Computer Vision', 'Deep Learning'],
    experience: [{ title: 'AI Research Intern', company: 'Meta AI Lab', duration: 'Summer 2025' }],
    education: [{ school: 'Stanford University', degree: 'M.S. Computer Science (AI)', year: '2024 - 2026' }],
    connections: 58, profileViews: 310,
  },
  {
    name: 'Marcus Vance', email: 'marcus.vance@cmu.edu',
    title: 'UI/UX Product Designer | Design System Advocate',
    school: 'Carnegie Mellon University', location: 'Pittsburgh, PA',
    about: 'HCI major dedicated to designing intuitive, accessible digital experiences and interactive web prototypes.',
    avatar: 'https://randomuser.me/api/portraits/men/54.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
    skills: ['Figma', 'UI/UX Design', 'User Research', 'Design Systems', 'Prototyping', 'Tailwind CSS'],
    experience: [{ title: 'Product Design Intern', company: 'Figma', duration: 'Summer 2025' }],
    education: [{ school: 'Carnegie Mellon University', degree: 'B.S. Human-Computer Interaction', year: '2023 - 2026' }],
    connections: 35, profileViews: 142,
  },
  {
    name: 'Priya Sharma', email: 'priya.sharma@berkeley.edu',
    title: 'Data Science & Business Analytics | Berkeley DataLab',
    school: 'UC Berkeley', location: 'Berkeley, CA',
    about: 'Data Scientist exploring statistical modeling, financial data pipelines, and predictive analytics for tech startups.',
    avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    skills: ['SQL', 'Python', 'pandas', 'Tableau', 'R', 'Machine Learning', 'Big Data'],
    experience: [{ title: 'Data Analytics Intern', company: 'Amazon', duration: 'Summer 2025' }],
    education: [{ school: 'UC Berkeley', degree: 'B.S. Data Science & Economics', year: '2023 - 2026' }],
    connections: 49, profileViews: 220,
  },
  {
    name: 'David Kim', email: 'david.kim@harvard.edu',
    title: 'Cybersecurity & Cloud Systems Engineer',
    school: 'Harvard University', location: 'Cambridge, MA',
    about: 'Cybersecurity enthusiast with focus on zero-trust architectures, penetration testing, and AWS security automation.',
    avatar: 'https://randomuser.me/api/portraits/men/28.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    skills: ['Cybersecurity', 'AWS', 'Linux', 'Python', 'Network Security', 'Ethical Hacking'],
    experience: [{ title: 'Security Engineer Intern', company: 'Cloudflare', duration: 'Summer 2025' }],
    education: [{ school: 'Harvard University', degree: 'B.A. Computer Science', year: '2022 - 2026' }],
    connections: 29, profileViews: 115,
  },
  {
    name: 'Ananya Patel', email: 'ananya.patel@iitb.ac.in',
    title: 'Software Engineer Intern @ Microsoft | IIT Bombay',
    school: 'IIT Bombay', location: 'Mumbai, India',
    about: 'Building scalable microservices and cloud-native apps. Interested in distributed systems, Kubernetes, and DevOps culture.',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1200&auto=format&fit=crop&q=80',
    skills: ['Java', 'Spring Boot', 'Kubernetes', 'Azure', 'Microservices', 'REST APIs'],
    experience: [{ title: 'Software Engineer Intern', company: 'Microsoft', duration: 'Summer 2025' }],
    education: [{ school: 'IIT Bombay', degree: 'B.Tech Computer Science', year: '2022 - 2026' }],
    connections: 61, profileViews: 275,
  },
  {
    name: 'James Walker', email: 'james.walker@oxford.ac.uk',
    title: 'Backend Engineer | Golang & Rust enthusiast | Oxford CS',
    school: 'University of Oxford', location: 'Oxford, UK',
    about: 'Systems programmer with deep interest in compiler design, concurrency, and high-performance web servers.',
    avatar: 'https://randomuser.me/api/portraits/men/62.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80',
    skills: ['Golang', 'Rust', 'C++', 'gRPC', 'PostgreSQL', 'Redis', 'Linux'],
    experience: [{ title: 'Backend Intern', company: 'DeepMind', duration: 'Summer 2025' }],
    education: [{ school: 'University of Oxford', degree: 'MEng Computer Science', year: '2021 - 2025' }],
    connections: 38, profileViews: 163,
  },
  {
    name: 'Fatima Al-Zahra', email: 'fatima.alzahra@nyu.edu',
    title: 'Mobile Developer | iOS & React Native | NYU',
    school: 'NYU', location: 'New York, NY',
    about: 'Building delightful mobile-first experiences. Passionate about accessibility, performance optimization, and SwiftUI.',
    avatar: 'https://randomuser.me/api/portraits/women/11.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&auto=format&fit=crop&q=80',
    skills: ['Swift', 'React Native', 'iOS', 'Firebase', 'Xcode', 'TypeScript'],
    experience: [{ title: 'iOS Developer Intern', company: 'Apple', duration: 'Summer 2025' }],
    education: [{ school: 'NYU', degree: 'B.S. Computer Science', year: '2023 - 2027' }],
    connections: 27, profileViews: 98,
  },
  {
    name: 'Liam Thompson', email: 'liam.thompson@uoft.ca',
    title: 'DevOps & Cloud Infrastructure | University of Toronto',
    school: 'University of Toronto', location: 'Toronto, Canada',
    about: 'Automating everything using Terraform, CI/CD pipelines, and container orchestration. AWS Solutions Architect certified.',
    avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80',
    skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Jenkins', 'CI/CD', 'Python'],
    experience: [{ title: 'Cloud Engineering Intern', company: 'AWS', duration: 'Summer 2025' }],
    education: [{ school: 'University of Toronto', degree: 'B.Eng Software Engineering', year: '2022 - 2026' }],
    connections: 44, profileViews: 187,
  },
  {
    name: 'Zara Ahmed', email: 'zara.ahmed@lse.ac.uk',
    title: 'FinTech & Blockchain Developer | London School of Economics',
    school: 'London School of Economics', location: 'London, UK',
    about: 'Working at the intersection of finance, DeFi, and smart contract engineering. Building blockchain solutions for real-world use cases.',
    avatar: 'https://randomuser.me/api/portraits/women/56.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1639762681057-408e52192e55?w=1200&auto=format&fit=crop&q=80',
    skills: ['Solidity', 'Web3.js', 'Ethereum', 'DeFi', 'Python', 'Smart Contracts'],
    experience: [{ title: 'Blockchain Developer Intern', company: 'Coinbase', duration: 'Summer 2025' }],
    education: [{ school: 'LSE', degree: 'BSc Mathematics & Computer Science', year: '2022 - 2025' }],
    connections: 32, profileViews: 141,
  },
  {
    name: 'Carlos Mendoza', email: 'carlos.mendoza@ucla.edu',
    title: 'Game Developer & Graphics Programmer | UCLA',
    school: 'UCLA', location: 'Los Angeles, CA',
    about: 'Building immersive 3D experiences with Unity and Unreal Engine. Specializing in GPU shader programming and real-time rendering.',
    avatar: 'https://randomuser.me/api/portraits/men/86.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=1200&auto=format&fit=crop&q=80',
    skills: ['Unity', 'C#', 'Unreal Engine', 'HLSL', 'OpenGL', 'Blender', 'C++'],
    experience: [{ title: 'Game Dev Intern', company: 'EA Games', duration: 'Summer 2025' }],
    education: [{ school: 'UCLA', degree: 'B.S. Computer Science (Graphics)', year: '2023 - 2027' }],
    connections: 21, profileViews: 92,
  },
  {
    name: 'Mei Lin', email: 'mei.lin@tsinghua.edu.cn',
    title: 'AI Ethics & NLP Researcher | Tsinghua University',
    school: 'Tsinghua University', location: 'Beijing, China',
    about: 'Working on interpretable machine learning, fairness in AI systems, and Chinese NLP. Published 3 papers in top ML conferences.',
    avatar: 'https://randomuser.me/api/portraits/women/79.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80',
    skills: ['Python', 'BERT', 'Hugging Face', 'PyTorch', 'NLP', 'Fairness in AI'],
    experience: [{ title: 'NLP Research Intern', company: 'Baidu', duration: 'Summer 2025' }],
    education: [{ school: 'Tsinghua University', degree: 'M.S. Artificial Intelligence', year: '2024 - 2026' }],
    connections: 53, profileViews: 241,
  },
  {
    name: 'Isabella Rodriguez', email: 'isabella.rodriguez@gatech.edu',
    title: 'Robotics & Embedded Systems Engineer | Georgia Tech',
    school: 'Georgia Tech', location: 'Atlanta, GA',
    about: 'Designing autonomous robotic systems using ROS, computer vision, and SLAM algorithms. Hardware and software in equal measure.',
    avatar: 'https://randomuser.me/api/portraits/women/18.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&auto=format&fit=crop&q=80',
    skills: ['ROS', 'Python', 'C++', 'Computer Vision', 'SLAM', 'Embedded C', 'Arduino'],
    experience: [{ title: 'Robotics Intern', company: 'Boston Dynamics', duration: 'Summer 2025' }],
    education: [{ school: 'Georgia Tech', degree: 'B.S. Robotics Engineering', year: '2022 - 2026' }],
    connections: 36, profileViews: 155,
  },
  {
    name: 'Ryan Okafor', email: 'ryan.okafor@columbia.edu',
    title: 'Product Manager | Growth Strategy | Columbia Business',
    school: 'Columbia University', location: 'New York, NY',
    about: 'Bridging engineering and business. Focused on product roadmaps, user research, and growth analytics for tech companies.',
    avatar: 'https://randomuser.me/api/portraits/men/91.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&auto=format&fit=crop&q=80',
    skills: ['Product Management', 'Agile', 'SQL', 'User Research', 'Figma', 'A/B Testing'],
    experience: [{ title: 'APM Intern', company: 'LinkedIn', duration: 'Summer 2025' }],
    education: [{ school: 'Columbia University', degree: 'MBA + B.S. Computer Science', year: '2022 - 2026' }],
    connections: 74, profileViews: 392,
  },
  {
    name: 'Aisha Nkosi', email: 'aisha.nkosi@uct.ac.za',
    title: 'Software Engineer in Test | Automation & QA | UCT',
    school: 'University of Cape Town', location: 'Cape Town, South Africa',
    about: 'Building reliable software through rigorous testing. Expert in Cypress, Selenium, and test-driven development workflows.',
    avatar: 'https://randomuser.me/api/portraits/women/37.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=80',
    skills: ['Cypress', 'Selenium', 'Jest', 'Python', 'API Testing', 'TDD', 'CI/CD'],
    experience: [{ title: 'QA Engineer Intern', company: 'Shopify', duration: 'Summer 2025' }],
    education: [{ school: 'University of Cape Town', degree: 'B.S. Computer Science', year: '2022 - 2026' }],
    connections: 29, profileViews: 112,
  },
  {
    name: 'Takeshi Yamamoto', email: 'takeshi.yamamoto@keio.ac.jp',
    title: 'Full Stack Engineer | Tokyo | Keio University',
    school: 'Keio University', location: 'Tokyo, Japan',
    about: 'Building fintech and e-commerce platforms using Next.js, Rails, and PostgreSQL. Open-source contributor to several popular libraries.',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
    skills: ['Next.js', 'Ruby on Rails', 'PostgreSQL', 'TypeScript', 'GraphQL', 'Redis'],
    experience: [{ title: 'Full Stack Intern', company: 'Mercari', duration: 'Summer 2025' }],
    education: [{ school: 'Keio University', degree: 'B.S. Computer Science', year: '2022 - 2026' }],
    connections: 33, profileViews: 148,
  },
  {
    name: 'Elena Novak', email: 'elena.novak@ethz.ch',
    title: 'HPC & Parallel Computing Researcher | ETH Zürich',
    school: 'ETH Zürich', location: 'Zürich, Switzerland',
    about: 'Passionate about high-performance computing, CUDA programming, and scientific simulation. Research assistant at D-INFK.',
    avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=1200&auto=format&fit=crop&q=80',
    skills: ['C++', 'CUDA', 'MPI', 'OpenMP', 'Python', 'Linux', 'HPC'],
    experience: [{ title: 'HPC Research Intern', company: 'CERN', duration: 'Summer 2025' }],
    education: [{ school: 'ETH Zürich', degree: 'M.S. Computer Science', year: '2023 - 2025' }],
    connections: 45, profileViews: 199,
  },
  {
    name: 'Mohammed Al-Farsi', email: 'mohammed.alfarsi@kaust.edu.sa',
    title: 'Computational Biology & Bioinformatics | KAUST',
    school: 'KAUST', location: 'Thuwal, Saudi Arabia',
    about: 'Applying ML algorithms to genomics data, protein folding, and drug discovery pipelines. Bridging biology and computer science.',
    avatar: 'https://randomuser.me/api/portraits/men/71.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&auto=format&fit=crop&q=80',
    skills: ['Python', 'R', 'BioPython', 'Machine Learning', 'Bioinformatics', 'Next-Gen Sequencing'],
    experience: [{ title: 'Research Intern', company: 'Genentech', duration: 'Summer 2025' }],
    education: [{ school: 'KAUST', degree: 'M.S. Computational Biosciences', year: '2024 - 2026' }],
    connections: 24, profileViews: 87,
  },
  {
    name: 'Sarah Johnson', email: 'sarah.johnson@umich.edu',
    title: 'Frontend Engineer | Web Accessibility Advocate | UMich',
    school: 'University of Michigan', location: 'Ann Arbor, MI',
    about: 'Crafting pixel-perfect, WCAG-compliant web interfaces. Core contributor to several open-source component libraries.',
    avatar: 'https://randomuser.me/api/portraits/women/48.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=1200&auto=format&fit=crop&q=80',
    skills: ['React', 'Vue.js', 'CSS', 'Web Accessibility', 'Storybook', 'WebGL', 'TypeScript'],
    experience: [{ title: 'Frontend Intern', company: 'Stripe', duration: 'Summer 2025' }],
    education: [{ school: 'University of Michigan', degree: 'B.S. Computer Science', year: '2023 - 2027' }],
    connections: 51, profileViews: 234,
  },
  {
    name: 'Arjun Mehta', email: 'arjun.mehta@iitd.ac.in',
    title: 'Competitive Programmer | CP Expert | IIT Delhi',
    school: 'IIT Delhi', location: 'Delhi, India',
    about: 'Codeforces Grandmaster. 5-time ACM-ICPC regionals. I love breaking down hard problems into elegant algorithms.',
    avatar: 'https://randomuser.me/api/portraits/men/20.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&auto=format&fit=crop&q=80',
    skills: ['C++', 'Algorithms', 'Data Structures', 'Dynamic Programming', 'Graph Theory', 'Python'],
    experience: [{ title: 'Software Development Intern', company: 'Uber', duration: 'Summer 2025' }],
    education: [{ school: 'IIT Delhi', degree: 'B.Tech Computer Science', year: '2022 - 2026' }],
    connections: 67, profileViews: 312,
  },
  {
    name: 'Nadia Kowalski', email: 'nadia.kowalski@uw.edu.pl',
    title: 'AR/VR Engineer | Spatial Computing | Warsaw University',
    school: 'Warsaw University of Technology', location: 'Warsaw, Poland',
    about: 'Developing immersive AR/VR experiences using Unity, ARKit, and Meta Quest SDK. Advancing human-spatial interaction paradigms.',
    avatar: 'https://randomuser.me/api/portraits/women/60.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=1200&auto=format&fit=crop&q=80',
    skills: ['Unity', 'ARKit', 'WebXR', 'Three.js', 'C#', 'Meta Quest SDK', 'Blender'],
    experience: [{ title: 'XR Developer Intern', company: 'Meta Reality Labs', duration: 'Summer 2025' }],
    education: [{ school: 'Warsaw University of Technology', degree: 'M.S. Computer Graphics', year: '2023 - 2025' }],
    connections: 18, profileViews: 76,
  },
  {
    name: 'Tyler Brooks', email: 'tyler.brooks@uchicago.edu',
    title: 'Quantitative Research & Algorithmic Trading | UChicago',
    school: 'University of Chicago', location: 'Chicago, IL',
    about: 'Quant enthusiast building high-frequency trading models using ML and numerical optimization. Math nerd at heart.',
    avatar: 'https://randomuser.me/api/portraits/men/36.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&auto=format&fit=crop&q=80',
    skills: ['Python', 'C++', 'NumPy', 'pandas', 'Quantitative Finance', 'ML', 'Statistics'],
    experience: [{ title: 'Quant Research Intern', company: 'Jane Street', duration: 'Summer 2025' }],
    education: [{ school: 'University of Chicago', degree: 'B.S. Mathematics & Statistics', year: '2022 - 2026' }],
    connections: 40, profileViews: 178,
  },
  {
    name: 'Yasmine Dubois', email: 'yasmine.dubois@polytechnique.fr',
    title: 'Computer Vision & Autonomous Vehicles | Polytechnique',
    school: 'École Polytechnique', location: 'Paris, France',
    about: 'Building perception systems for autonomous vehicles using LiDAR, camera fusion, and deep learning object detection.',
    avatar: 'https://randomuser.me/api/portraits/women/25.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop&q=80',
    skills: ['Computer Vision', 'PyTorch', 'LiDAR', 'ROS', 'YOLO', 'OpenCV', 'Python'],
    experience: [{ title: 'Computer Vision Intern', company: 'Waymo', duration: 'Summer 2025' }],
    education: [{ school: 'École Polytechnique', degree: 'M.S. Computer Vision & Robotics', year: '2023 - 2025' }],
    connections: 29, profileViews: 127,
  },
  {
    name: 'Kwame Asante', email: 'kwame.asante@unilag.edu.ng',
    title: 'Backend Developer | Open Source | University of Lagos',
    school: 'University of Lagos', location: 'Lagos, Nigeria',
    about: 'Building developer tools and REST APIs serving millions of requests. Open-source maintainer of popular Node.js libraries.',
    avatar: 'https://randomuser.me/api/portraits/men/58.jpg',
    coverPhoto: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1200&auto=format&fit=crop&q=80',
    skills: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'Docker', 'APIs', 'JavaScript'],
    experience: [{ title: 'Backend Intern', company: 'Andela', duration: 'Summer 2025' }],
    education: [{ school: 'University of Lagos', degree: 'B.S. Computer Science', year: '2021 - 2025' }],
    connections: 46, profileViews: 203,
  },
];

const postsData = [
  {
    content: '🚀 Thrilled to announce that CampusConnect just crossed 500 GitHub stars! This student networking platform is gaining amazing traction. Huge thanks to everyone who tested early features and gave feedback. The journey from idea to real product is incredible.',
    media: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '💡 Published our latest research paper on "Optimizing Transformer Inference for Mobile Edge Devices" at NeurIPS Workshop 2025! You can find the interactive demo on my profile. The inference latency reduction we achieved is 3x faster than baseline!',
    media: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🎨 Just finished redesigning the hackathon design system! Here is a sneak peek of the dark-mode color palette and micro-interactions. The goal: zero learning curve. Every component tested with 12 real users before ship.',
    media: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '📊 Conducted a deep-dive analysis on tech internship hiring trends for 2025! Python and React remain top required skills across 85% of internship listings. Full report on my blog linked in bio.',
    media: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🔐 Just passed my AWS Security Specialty Certification! Cloud security is the future. If you are interested in zero-trust architecture or IAM best practices, feel free to connect.',
    media: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '☕ Day in the life as a SWE intern at Microsoft: morning standups, debugging microservices, reviewing PRs, and learning from incredible engineers! 3 months and I have shipped 4 features to production.',
    media: 'https://images.unsplash.com/photo-1542744094-24638eff58bb?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '⚙️ Open sourced my Go-based HTTP load balancer that handles 100k+ RPS with sub-millisecond latency! Built it during my Oxford thesis project. All code on GitHub.',
    media: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '📱 My first React Native app just hit 10,000 downloads on the App Store! It started as a weekend project during Apple internship and people actually use it daily. Never stop building your ideas.',
    media: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '☁️ Automated our entire AWS infrastructure with Terraform! 200+ resource provisioned with one command. Infrastructure as Code is not optional anymore - it is essential for any serious team.',
  },
  {
    content: '🔗 Excited to share my first smart contract deployed on Ethereum mainnet! This DeFi staking protocol locks collateral and auto-distributes yield to token holders. Check it out on Etherscan.',
    media: 'https://images.unsplash.com/photo-1639762681057-408e52192e55?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🎮 Our indie game "Planet Drift" just launched on Steam Early Access! 2 years of work by a 2-person team. Procedural planet generation using GPU compute shaders.',
    media: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🤖 My paper on fairness in NLP systems was accepted at ACL 2025! We show that tokenizers themselves introduce linguistic bias against low-resource languages. Full paper is now on ArXiv.',
    media: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🦾 Unveiling our research robot Athena at ICRA 2025! She can navigate cluttered indoor environments autonomously using only a single front-facing RGB camera and no LIDAR.',
    media: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '📣 After 6 months as an APM intern at LinkedIn, here are the 5 most important things I learned about product management that no textbook will teach you.',
  },
  {
    content: '🧪 Just shipped a fully automated Cypress test suite covering 240+ end-to-end scenarios for our e-commerce platform! Zero manual regression testing means 3x faster release cycles.',
    media: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🇯🇵 Reflecting on my internship at Mercari Tokyo! The engineering culture here is extremely data-driven. Every feature ships with a strict rollout plan and real-time metric dashboards.',
    media: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '⚡ Ran our simulation on 10,000 CPU cores at CERN using OpenMPI. Total compute used: 2.5 million CPU-hours in 6 hours. HPC is just magic.',
    media: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🧬 AlphaFold changed the game. We extended their approach for predicting RNA secondary structures and got 89% accuracy on benchmark datasets. Bioinformatics is the most exciting field right now.',
    media: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '♿ Accessibility is not a feature, it is a right. Fixed 55 WCAG 2.2 violations in our app this sprint. Screen readers, keyboard navigation, and color contrast all pass now.',
  },
  {
    content: '🏆 Won Codeforces Round 924 with a first place finish! Problem E required a beautiful monotone stack trick. If you want to practice CP reach out - study groups are always open.',
  },
  {
    content: '🥽 Demoing our AR campus navigation app at ISMAR 2025 this week! Anchored 3D waypoints persist across sessions using ARKit world tracking. Super proud of what we built.',
    media: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '📈 My alpha-generating factor model outperformed the S&P 500 by 14% on out-of-sample data over 18 months. Feature engineering on order flow imbalance and market microstructure signals.',
  },
  {
    content: '🚗 Our autonomous vehicle just completed its first 100km drive on public streets with zero disengagements! The sensor fusion pipeline combining LiDAR + cameras is performing above expectations.',
    media: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🌍 Grateful to contribute to open-source from Lagos! Just became a top maintainer on a Node.js project with 15k GitHub stars. Your location does not limit your global impact.',
    media: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&auto=format&fit=crop&q=80',
  },
  {
    content: '🎓 Officially graduated! 4 years, 2 internships, 1 startup attempt, countless hackathons, and the most amazing connections made here on CampusConnect. What a ride! Next stop: full-time SWE at Google.',
    media: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&auto=format&fit=crop&q=80',
  },
];

const jobsData = [
  {
    title: 'Software Engineering Intern', company: 'Google', location: 'Mountain View, CA',
    logo: '/logos/google.svg',
    type: 'Internship', workplaceType: 'Hybrid',
    description: 'Join Google as a Software Engineering Intern for Summer 2026! You will work alongside world-class engineers on scalable distributed systems, cloud computing AI tools, and web infrastructure that serves billions of users.',
    requirements: ['Pursuing BS/MS in Computer Science or related STEM', 'Proficiency in C++, Java, Python, or JavaScript/TypeScript', 'Strong algorithms & data structures foundation', 'Minimum 3.5 GPA'],
  },
  {
    title: 'AI Research Intern', company: 'Microsoft', location: 'Redmond, WA',
    logo: '/logos/microsoft.svg',
    type: 'Internship', workplaceType: 'Remote',
    description: 'Work on state-of-the-art Azure AI foundation models, multi-modal LLM optimizations, and generative AI features for Microsoft 365 and GitHub Copilot.',
    requirements: ['Pursuing Masters or PhD in CS, Data Science, or AI', 'Hands-on experience with PyTorch or TensorFlow', 'Publication record at top AI conferences is a plus'],
  },
  {
    title: 'UI/UX Product Design Intern', company: 'Figma', location: 'San Francisco, CA',
    logo: '/logos/figma.svg',
    type: 'Internship', workplaceType: 'Remote',
    description: 'Create wireframes, high-fidelity prototypes, and interactive design components for Figma\'s collaborative design tools used by 8M+ designers worldwide.',
    requirements: ['Portfolio demonstrating UX research, visual design, and prototyping', 'Proficiency in Figma and component system design', 'Experience with user testing and accessibility'],
  },
  {
    title: 'Backend Engineer - APIs', company: 'Stripe', location: 'Remote',
    logo: '/logos/stripe.svg',
    type: 'Full-time', workplaceType: 'Remote',
    description: 'Design and build critical payment infrastructure APIs used by millions of businesses. Work on distributed systems processing hundreds of billions of dollars annually.',
    requirements: ['3+ years backend engineering experience', 'Expert-level knowledge of Go, Ruby, or Java', 'Experience designing large-scale distributed APIs'],
  },
  {
    title: 'Data Scientist Intern', company: 'Netflix', location: 'Los Gatos, CA',
    logo: '/logos/netflix.svg',
    type: 'Internship', workplaceType: 'Hybrid',
    description: 'Work on Netflix\'s recommendation algorithms, A/B experimentation infrastructure, and content personalization models that serve 270M+ subscribers.',
    requirements: ['Pursuing MS/PhD in Statistics, ML, or Data Science', 'Expert-level Python and SQL skills', 'Familiarity with Spark and large-scale data pipelines'],
  },
  {
    title: 'Cloud Infrastructure Intern', company: 'Amazon Web Services', location: 'Seattle, WA',
    logo: '/logos/aws.svg',
    type: 'Internship', workplaceType: 'Hybrid',
    description: 'Join the team building the infrastructure that powers the internet. Work on EC2, S3, Lambda, or EKS reliability, performance, and scalability.',
    requirements: ['Strong fundamentals in distributed systems and OS', 'Experience with Linux and networking', 'Programming in Python, Java, or C++'],
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas...');

    await User.deleteMany({});
    await Post.deleteMany({});
    await Connection.deleteMany({});
    await Message.deleteMany({});
    await Job.deleteMany({});
    console.log('🧹 Cleared existing data.');

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const usersToCreate = usersData.map(u => ({ ...u, password: passwordHash }));
    const createdUsers = await User.insertMany(usersToCreate);
    console.log(`👥 Created ${createdUsers.length} user accounts.`);

    // Create posts - one per user
    const postsToCreate = createdUsers.map((user, i) => ({
      author: user._id,
      content: postsData[i % postsData.length].content,
      media: postsData[i % postsData.length].media || undefined,
      likes: createdUsers.filter((_, j) => j !== i && j % 3 !== 0).map(u => u._id),
      comments: [
        {
          user: createdUsers[(i + 1) % createdUsers.length]._id,
          text: ['Great insight!', 'So inspiring, thanks for sharing!', 'This is awesome work!', 'Congrats on this milestone!', 'Amazing achievement! 🔥'][i % 5],
        },
        {
          user: createdUsers[(i + 2) % createdUsers.length]._id,
          text: ['Love to see this!', 'Following for more updates.', 'Bookmarked this!', 'Huge congratulations!', 'This gave me so much motivation.'][i % 5],
        },
      ],
    }));
    // Extra posts from top users
    const rohit = createdUsers[0];
    const alex = createdUsers[1];
    const sophia = createdUsers[2];
    postsToCreate.push(
      {
        author: rohit._id,
        content: '🌟 Just implemented real-time messaging in CampusConnect using MongoDB change streams. Students can now chat with each other instantly without page refresh. Here\'s how the architecture works...',
        media: 'https://images.unsplash.com/photo-1536148935331-408321065b18?w=900&auto=format&fit=crop&q=80',
        likes: createdUsers.slice(1, 10).map(u => u._id),
        comments: [{ user: sophia._id, text: 'MongoDB change streams are so elegant for real-time!' }],
      },
      {
        author: alex._id,
        content: '📚 Resources I used to prepare for my Google SWE interview:\n1. Cracking the Coding Interview\n2. LeetCode Top 150\n3. System Design Primer on GitHub\n4. Grokking the System Design Interview\nPractice consistently, not intensively!',
        likes: createdUsers.slice(2, 15).map(u => u._id),
        comments: [
          { user: createdUsers[5]._id, text: 'The system design primer resource is gold!' },
          { user: createdUsers[8]._id, text: 'Thanks Alex! Can you share your weekly study plan?' },
        ],
      },
      {
        author: sophia._id,
        content: '🧠 Hot take: Most companies do NOT need a custom LLM. Fine-tuned open-source models on your domain data + good prompt engineering beats a generic GPT-4 for 80% of use cases. Change my mind.',
        likes: createdUsers.slice(0, 18).map(u => u._id),
        comments: [
          { user: alex._id, text: 'Completely agree! RAG + fine-tuning is underrated.' },
          { user: createdUsers[12]._id, text: 'This. The compute vs. precision tradeoff is real.' },
        ],
      }
    );

    await Post.insertMany(postsToCreate);
    console.log(`📝 Created ${postsToCreate.length} posts.`);

    // Connections: mix of accepted and pending
    const connectionsToCreate = [];
    for (let i = 0; i < createdUsers.length; i++) {
      for (let j = i + 1; j < createdUsers.length; j++) {
        if ((i + j) % 3 !== 0) {
          connectionsToCreate.push({
            sender: createdUsers[i]._id,
            receiver: createdUsers[j]._id,
            status: (i + j) % 5 === 0 ? 'pending' : 'accepted',
          });
        }
      }
    }
    await Connection.insertMany(connectionsToCreate);
    console.log(`🤝 Created ${connectionsToCreate.length} connections.`);

    // Messages between users
    const messagePairs = [
      [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [0, 6], [1, 7],
    ];
    const sampleTexts = [
      ['Hey! I loved your recent post!', 'Thanks so much! Means a lot.', 'Would love to collaborate on something!', 'Definitely, let\'s schedule a call!'],
      ['Saw your project on GitHub, impressive work!', 'Thank you! It was a fun challenge.', 'I had a similar architecture in my project.', 'Oh nice, let\'s compare notes!'],
      ['Congrats on the internship offer!', 'Thank you! Super excited for it!', 'Which team will you be on?', 'Platform Engineering, you?'],
    ];
    const messagesInsert = [];
    messagePairs.forEach(([a, b], idx) => {
      const texts = sampleTexts[idx % sampleTexts.length];
      texts.forEach((text, ti) => {
        messagesInsert.push({
          sender: ti % 2 === 0 ? createdUsers[a]._id : createdUsers[b]._id,
          receiver: ti % 2 === 0 ? createdUsers[b]._id : createdUsers[a]._id,
          text,
          read: ti < texts.length - 1,
          createdAt: new Date(Date.now() - (texts.length - ti) * 60 * 1000),
        });
      });
    });
    await Message.insertMany(messagesInsert);
    console.log(`💬 Created ${messagesInsert.length} messages.`);

    // Jobs
    const jobsToCreate = jobsData.map((j, i) => ({
      ...j,
      postedBy: createdUsers[i % createdUsers.length]._id,
      applications: i < 3 ? [{ applicant: createdUsers[(i + 5) % createdUsers.length]._id, coverNote: 'Highly interested in this role!' }] : [],
    }));
    await Job.insertMany(jobsToCreate);
    console.log(`💼 Created ${jobsToCreate.length} job postings.`);

    console.log('\n====================================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('====================================================');
    console.log(`\n🔑 All accounts use password: ${DEMO_PASSWORD}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
