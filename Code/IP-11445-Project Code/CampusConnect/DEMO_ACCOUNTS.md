# CampusConnect – Demo Accounts & Test Credentials 🎓

> **All accounts share the same password:** `campus123`
> 
> Frontend: http://localhost:3000 | Backend: http://localhost:5000

---

## 👤 All 25 Demo Accounts

| # | Name | Email | Institution | Role / Specialization |
|---|---|---|---|---|
| 1 | **Rohit Thatikonda** *(Owner)* | `rohitthatikonda@gmail.com` | VIT University | Full Stack Developer |
| 2 | Alex Rivera | `alex.rivera@mit.edu` | MIT | CS & AI Major – Google Intern |
| 3 | Sophia Chen | `sophia.chen@stanford.edu` | Stanford University | AI & ML Researcher – Meta AI |
| 4 | Marcus Vance | `marcus.vance@cmu.edu` | Carnegie Mellon | UI/UX Designer – Figma Intern |
| 5 | Priya Sharma | `priya.sharma@berkeley.edu` | UC Berkeley | Data Scientist – Amazon Intern |
| 6 | David Kim | `david.kim@harvard.edu` | Harvard University | Cybersecurity – Cloudflare Intern |
| 7 | Ananya Patel | `ananya.patel@iitb.ac.in` | IIT Bombay | Backend Engineer – Microsoft Intern |
| 8 | James Walker | `james.walker@oxford.ac.uk` | University of Oxford | Golang/Rust – DeepMind Intern |
| 9 | Fatima Al-Zahra | `fatima.alzahra@nyu.edu` | NYU | iOS Developer – Apple Intern |
| 10 | Liam Thompson | `liam.thompson@uoft.ca` | University of Toronto | DevOps & Cloud – AWS Intern |
| 11 | Zara Ahmed | `zara.ahmed@lse.ac.uk` | London School of Economics | Blockchain/DeFi – Coinbase Intern |
| 12 | Carlos Mendoza | `carlos.mendoza@ucla.edu` | UCLA | Game Developer – EA Games Intern |
| 13 | Mei Lin | `mei.lin@tsinghua.edu.cn` | Tsinghua University | AI Ethics & NLP – Baidu Intern |
| 14 | Isabella Rodriguez | `isabella.rodriguez@gatech.edu` | Georgia Tech | Robotics – Boston Dynamics Intern |
| 15 | Ryan Okafor | `ryan.okafor@columbia.edu` | Columbia University | Product Manager – LinkedIn APM |
| 16 | Aisha Nkosi | `aisha.nkosi@uct.ac.za` | University of Cape Town | QA Engineer – Shopify Intern |
| 17 | Takeshi Yamamoto | `takeshi.yamamoto@keio.ac.jp` | Keio University | Full Stack – Mercari Intern |
| 18 | Elena Novak | `elena.novak@ethz.ch` | ETH Zürich | HPC & Parallel Computing – CERN |
| 19 | Mohammed Al-Farsi | `mohammed.alfarsi@kaust.edu.sa` | KAUST | Computational Biology – Genentech |
| 20 | Sarah Johnson | `sarah.johnson@umich.edu` | University of Michigan | Frontend & Accessibility – Stripe |
| 21 | Arjun Mehta | `arjun.mehta@iitd.ac.in` | IIT Delhi | Competitive Programmer – Uber |
| 22 | Nadia Kowalski | `nadia.kowalski@uw.edu.pl` | Warsaw University of Technology | AR/VR Engineer – Meta Reality Labs |
| 23 | Tyler Brooks | `tyler.brooks@uchicago.edu` | University of Chicago | Quant Research – Jane Street |
| 24 | Yasmine Dubois | `yasmine.dubois@polytechnique.fr` | École Polytechnique | Computer Vision – Waymo |
| 25 | Kwame Asante | `kwame.asante@unilag.edu.ng` | University of Lagos | Backend Dev – Andela |

---

## 🗄️ Database Information

| Item | Value |
|---|---|
| **Database Name** | `campusconnect` |
| **Cluster** | `cluster0.gsf4e.mongodb.net` |
| **Username** | `rohitthatikonda` |
| **Connection URI** | `mongodb+srv://rohitthatikonda:Rohit123@cluster0.gsf4e.mongodb.net/campusconnect` |

---

## 📊 Seeded Content Summary

| Content Type | Count |
|---|---|
| User Accounts | 25 |
| Feed Posts (with images) | 28 |
| Connection Records | 200 (mix of accepted + pending) |
| Direct Messages | 32 |
| Job & Internship Postings | 6 |

---

## 🧪 Feature Testing Walkthrough

### ✅ Login / Auth
- Login with any account using password `campus123`
- Test wrong password → should show **red error banner** + toast notification
- Test forgot password OTP → sends email from `project.mailer007@gmail.com`

### ✅ Home Feed
- All 25 accounts have individual posts with tech-themed Unsplash images
- Like and comment on posts — instant optimistic UI with 0ms latency
- Create a new post with or without image attachment

### ✅ Student Search
- Type "MIT", "Stanford", "React", "Python", "IIT" in the navbar search
- Real-time autocomplete dropdown appears with matching students

### ✅ Network Page
- Accept / Reject pending connection requests
- Send new connection requests to suggested students
- View all active connections with a "Message" quick-link

### ✅ Messages Page
- Click "Message" on any connection to open direct chat
- Send and receive real-time messages
- Unread message badges visible in conversation list

### ✅ Jobs & Internships
- Browse 6 high-quality internship/job listings
- Search by keyword or filter by type (Internship / Full-time)
- Click "Easy Apply" to submit a resume link + cover note
- Click "Post an Opportunity" to add a new listing

### ✅ Profile Pages
- View your own profile (avatar, cover photo, skills, experience, education)
- View other students' profiles and send connection requests
- Click "Edit Profile" to update your bio, skills, and photos
