# 🎓 CampusVerify (KYS) – Know Your Student

**A Smart Student Verification and Digital ID Management Platform**

CampusVerify (Know Your Student – KYS) is a full-stack web application designed to digitize and streamline student registration, document verification, and digital identity generation within educational institutions.

The platform provides a centralized system where students can submit their academic and personal information, teachers can verify uploaded documents, and administrators can make final approval decisions. Once approved, students can generate and download their digital ID cards.

The system follows a structured, role-based verification workflow to make student record management more organized, transparent, and efficient.

## 🚀 Live Application

**Live Website:** [https://campus-verify-lime.vercel.app/](https://campus-verify-lime.vercel.app/)

**GitHub Repository:** [https://github.com/Kanakramteke/CampusVerify](https://github.com/Kanakramteke/CampusVerify)

## ✨ Key Features

### 👨‍🎓 Student Portal

- Secure student registration and authentication.
- Submit personal, academic, and contact information.
- Upload required documents and supporting files.
- Track application and verification status.
- View document verification results.
- Receive notifications regarding application updates and correction requests.
- Re-upload documents when corrections are requested.
- Generate and download a digital student ID after final approval.

### 👨‍🏫 Teacher Portal

- Dedicated teacher dashboard.
- View students assigned to their department and academic year.
- Access submitted student applications.
- View uploaded student documents.
- Verify individual documents.
- Request document corrections with remarks.
- Review student information and document completeness.
- Submit a teacher report with a recommendation.
- Track the status of assigned applications.

### 🛡️ Administrator Portal

- Centralized administration dashboard.
- View submitted student applications.
- Review teacher verification reports and recommendations.
- Make final approval or rejection decisions.
- Manage student and teacher records.
- Monitor application verification progress.
- Ensure that final decisions are reflected in student accounts.

### 🔔 Notifications and Digital ID

- Application status notifications.
- Teacher correction remarks and student updates.
- Digital ID generation after successful final approval.

### 🔐 Security and File Management

- Role-based access control for Students, Teachers, and Administrators.
- Department, academic year, and session-based teacher access restrictions.

## 🔄 Application Workflow

CampusVerify follows a three-stage verification process.

```mermaid
flowchart TD
    A[Student Registration] --> B[Enter Personal and Academic Details]
    B --> C[Upload Required Documents]
    C --> D[Submit Application]
    D --> E[Teacher Reviews Application]
    E --> F{Document Verification}
    F -->|Corrections Required| G[Teacher Adds Remarks]
    G --> H[Student Receives Notification]
    H --> I[Student Re-uploads Documents]
    I --> E
    F -->|Documents Verified| J[Teacher Submits Report]
    J --> K[Admin Reviews Application]
    K --> L{Final Decision}
    L -->|Rejected| M[Student Receives Rejection Notification]
    L -->|Approved| N[Student Receives Approval Notification]
    N --> O[Digital ID Generation]
    O --> P[Download Digital ID]
```

**Stage 1 – Student Registration:** Students create accounts, enter their details, upload the required documents, and submit their applications.

**Stage 2 – Teacher Verification:** The assigned class teacher reviews the application, verifies individual documents, adds correction remarks when necessary, and submits a formal verification report with a recommendation.

**Stage 3 – Administrative Approval:** The administrator reviews the teacher's report and makes the final decision. Approved students receive a notification and can generate and download their digital ID.

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 14, React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Animations | Framer Motion |
| Backend | Next.js Server Actions and application-side logic |
| Database | PostgreSQL |
| ORM | Prisma ORM 5 |
| Authentication | Custom authentication with bcryptjs and JWT-based session handling |
| File Storage | Vercel Blob (Private Storage) |
| Deployment | Vercel |
| Database Hosting | Neon PostgreSQL |

## 🏗️ Architecture Overview

CampusVerify uses a full-stack Next.js architecture.

- **Presentation Layer:** Next.js App Router, React components, Tailwind CSS, and Framer Motion.
- **Application Layer:** Server Actions, authentication, role-based authorization, validation, and verification workflows.
- **Data Layer:** Prisma ORM connected to PostgreSQL for structured relational data management.
- **File Storage Layer:** Vercel Blob private storage for uploaded student documents.
- **Email Layer:** Resend for application-related email communication.

The application uses role-based authorization to ensure that students, teachers, and administrators can access only the functionality permitted for their roles.

## 📁 Project Structure

```text
CampusVerify/
│
├── app/
│   ├── (admin)/
│   │   └── admin/
│   │       ├── layout.tsx
│   │       ├── applications/
│   │       │   └── page.tsx
│   │       ├── class-teachers/
│   │       │   └── page.tsx
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── departments/
│   │       │   └── page.tsx
│   │       ├── digital-ids/
│   │       │   └── page.tsx
│   │       ├── reports/
│   │       │   └── page.tsx
│   │       ├── students/
│   │       │   ├── page.tsx
│   │       │   └── [id]/
│   │       │       └── page.tsx
│   │       └── teachers/
│   │           ├── page.tsx
│   │           ├── new/
│   │           │   └── page.tsx
│   │           └── [id]/
│   │               └── edit/
│   │                   └── page.tsx
│   │
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   ├── verify/
│   │   │   └── [token]/
│   │   │       └── page.tsx
│   │   └── verify-email/
│   │       └── page.tsx
│   │
│   ├── (student)/
│   │   └── student/
│   │       ├── layout.tsx
│   │       ├── application/
│   │       │   └── page.tsx
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── digital-id/
│   │       │   └── page.tsx
│   │       ├── documents/
│   │       │   └── page.tsx
│   │       ├── notifications/
│   │       │   └── page.tsx
│   │       ├── profile/
│   │       │   └── page.tsx
│   │       ├── registration/
│   │       │   └── page.tsx
│   │       └── status/
│   │           └── page.tsx
│   │
│   ├── (teacher)/
│   │   └── teacher/
│   │       ├── layout.tsx
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── history/
│   │       │   └── page.tsx
│   │       ├── notifications/
│   │       │   └── page.tsx
│   │       └── students/
│   │           ├── page.tsx
│   │           └── [id]/
│   │               └── verification/
│   │                   └── page.tsx
│   │
│   ├── account/
│   │   └── settings/
│   │       └── page.tsx
│   │
│   ├── api/
│   │   ├── files/
│   │   │   └── [versionId]/
│   │   │       └── route.ts
│   │   ├── notifications/
│   │   │   └── route.ts
│   │   ├── public/
│   │   │   └── verify/
│   │   │       └── [token]/
│   │   │           └── route.ts
│   │   └── reports/
│   │       └── route.ts
│   │
│   ├── support/
│   │   └── page.tsx
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── template.tsx
│
├── components/                 # Reusable UI components
│
├── lib/
│   ├── actions/                # Server Actions
│   ├── auth.ts                 # Authentication utilities
│   ├── storage.ts              # Private file storage
│   ├── mail.ts                 # Email integration
│   └── ...                     # Shared utilities
│
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Demo data seeding
│
├── public/                     # Static assets and images
│
├── tests/                      # Application tests
│
├── middleware.ts               # Route protection
├── .env.example                # Environment variable template
├── package.json                # Dependencies and scripts
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## 💻 Getting Started

Follow these instructions to run CampusVerify locally.

### Prerequisites

Make sure the following are installed:

- Node.js 18 or later
- npm
- PostgreSQL
- Git

You will also need accounts and credentials for the external services used by your configured storage and email integrations.

### 1. Clone the Repository

```bash
git clone https://github.com/Kanakramteke/CampusVerify.git
cd CampusVerify
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/kys_db?schema=public"

AUTH_SECRET="your_long_random_secret"

APP_URL="http://localhost:3000"

BLOB_READ_WRITE_TOKEN="your_vercel_blob_token"

RESEND_API_KEY="your_resend_api_key"

EMAIL_FROM="your_verified_sender_address"
```

Replace the placeholder values with your own credentials.

**Important:** Never commit your actual `.env` file, database credentials, API keys, or authentication secrets to GitHub.

### 4. Set Up the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE kys_db;
```

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply the database schema using the migrations included in the project:

```bash
npx prisma migrate dev
```

### 5. Start the Development Server

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

## ☁️ Deployment

CampusVerify is deployed using **Vercel**, with **Neon PostgreSQL** as the production database and **Vercel Blob** for private document storage.

Deployment configuration includes:

1. Push the project source code to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables in Vercel.
4. Connect the Neon PostgreSQL production database.
5. Configure the Vercel Blob storage token.
6. Configure Resend email credentials and a verified sender.
7. Deploy the application using Vercel.

### Production Services

| Service | Purpose |
|---|---|
| Vercel | Application hosting and deployment |
| Neon | Managed PostgreSQL database |
| Vercel Blob | Private document storage |
| Resend | Email delivery |

## 🎯 Project Objective

The primary objective of CampusVerify is to provide an organized, secure, and paperless student verification system that simplifies the student registration process, reduces manual document verification effort, and enables institutions to manage student records through a centralized digital platform.

By introducing a structured student–teacher–administrator workflow, CampusVerify improves transparency, accountability, and efficiency throughout the verification process.

## 👨‍💻 Author

**Kanak Ramteke**

- GitHub: [Kanakramteke](https://github.com/Kanakramteke)
- Repository: [CampusVerify](https://github.com/Kanakramteke/CampusVerify)

**CampusVerify – Making Student Verification Smarter, Simpler, and Digital.**
