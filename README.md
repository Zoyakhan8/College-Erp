# College ERP System

A full-stack, server-rendered **College Enterprise Resource Planning (ERP)** application built using **Node.js, Express.js, MongoDB, Mongoose, and EJS**.

The platform centralizes academic and administrative workflows through a multi-role architecture, providing dedicated functionality for Administrators, Heads of Departments (HODs), Faculty, Teachers, and Students.

It integrates student enrollment, hierarchical user provisioning, authentication, authorization, faculty management, lecture scheduling, attendance tracking, timetable management, examination coordination, and academic performance monitoring into a unified platform.

The application follows the **Model–View–Controller (MVC)** architectural pattern, with modular Express routes, controllers, Mongoose data models, and reusable middleware.

**Repository:** [College ERP – GitHub](https://github.com/Zoyakhan8/College-Erp)

---

## 1. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js | JavaScript runtime environment |
| Backend | Express.js | HTTP server and application routing |
| Database | MongoDB | NoSQL data persistence |
| ODM | Mongoose | Schema-based data modeling |
| View Engine | EJS | Server-side dynamic rendering |
| Frontend | HTML5, CSS3, JavaScript | User interface and client-side interactions |
| Authentication | JSON Web Tokens (JWT) | Token-based authentication |
| Session Management | Express Sessions | Session handling |
| Password Security | Argon2 | Password hashing |
| Email Services | Node.js email integration | OTP and invitation email delivery |
| Version Control | Git & GitHub | Source code management |

---

## 2. System Architecture

The application follows a modular MVC architecture to maintain separation of concerns between presentation, business logic, and data persistence.

### 2.1 Model Layer

Responsible for database schema definitions and data operations.

- Defines MongoDB document structures using Mongoose schemas.
- Handles data persistence and database interactions.
- Organizes entities into domain-specific models.
- Maintains application data related to users, students, faculty, subjects, attendance, examinations, and timetables.

### 2.2 View Layer

Uses EJS as the server-side templating engine.

- Renders dynamic HTML using server-side data.
- Provides role-specific dashboards and interfaces.
- Separates presentation logic from backend processing.
- Integrates client-side JavaScript for interactive functionality.

### 2.3 Controller Layer

Contains application-level business logic.

- Processes incoming HTTP requests.
- Coordinates interactions between Mongoose models and views.
- Performs application-specific CRUD operations.
- Handles business rules and workflow execution.
- Returns appropriate rendered views or HTTP responses.

### 2.4 Routing Layer

Uses Express Router to organize application endpoints.

- Maps HTTP requests to controller functions.
- Separates application routes from business logic.
- Integrates middleware for authentication, authorization, and validation.

### 2.5 Middleware Layer

Provides reusable request-processing functionality.

- Authentication verification.
- Role-based authorization.
- Invitation token verification.
- Request validation.
- Access control for protected resources.

### Request Lifecycle

```text
          Client Request
                |
                v
        Express Application
                |
                v
         Middleware Layer
                |
       +--------+---------+
       |        |         |
       v        v         v
      Auth   Authorization Validation
       |        |         |
       +--------+---------+
                |
                v
          Express Router
                |
                v
            Controller
                |
                v
          Mongoose Model
                |
                v
             MongoDB
                |
                v
         Controller Logic
                |
                v
          EJS Rendering
                |
                v
         HTTP Response
                |
                v
              Client
```

---

## 3. Authentication & Authorization Architecture

The application implements a hybrid authentication and authorization system combining JWT-based authentication, session management, and role-based access control.

### 3.1 Hybrid Authentication

- **JWT Authentication:** Implements JSON Web Token-based identity verification.
- **Session Management:** Maintains user session information for authenticated access.
- **IP Address Tracking:** Captures IP address information associated with user access and session activity.
- **Protected Routes:** Uses authentication middleware to restrict unauthorized access.
- **Secure Password Storage:** Uses Argon2 to hash passwords before storing credentials.
- **Logout Management:** Implements a dedicated logout workflow.

### 3.2 Argon2 Password Hashing

The application uses **Argon2**, a modern password-hashing algorithm, for protecting user credentials.

- Hashes passwords before database storage.
- Avoids storing passwords in plaintext.
- Uses password-hashing utilities to centralize credential handling.
- Supports secure password verification during authentication.
- Applies password hashing when credentials are created or updated through relevant account workflows.

### 3.3 Email Verification Using OTP

Implements email-based verification through a One-Time Password workflow.

- Generates OTPs for email verification.
- Sends verification codes through email.
- Validates user-submitted OTPs.
- Maintains OTP-related records using a dedicated database schema.
- Integrates email verification into the account verification workflow.

### 3.4 Forgot Password & Password Recovery

Provides a dedicated password recovery workflow for users who cannot access their accounts.

- Dedicated Forgot Password interface.
- Email-based password recovery workflow.
- Verification before allowing password updates.
- Argon2 hashing during password updates.
- Allows users to establish new login credentials through the recovery process.

### 3.5 Role-Based Access Control (RBAC)

The application implements role-specific access permissions for different institutional designations.

Supported roles:

- Administrator
- Head of Department (HOD)
- Faculty
- Teacher
- Student

Access to application resources and operations is controlled through authentication and authorization middleware.

---

## 4. Hierarchical Invitation & User Provisioning

The system implements an email-based invitation mechanism for controlled account creation.

Authorized users can invite individuals belonging to lower-level designations within the institutional hierarchy.

Rather than allowing unrestricted registration, the application uses an invitation-driven onboarding workflow.

### 4.1 Invitation Workflow

1. An authorized Administrator or HOD initiates an invitation for an eligible lower-level designation.
2. The application generates an invitation token.
3. An invitation email is sent to the recipient.
4. The email contains a registration link associated with the invitation.
5. The invitation remains valid only within its configured expiration period.
6. The recipient accesses the registration link.
7. Dedicated invitation verification middleware validates the invitation token.
8. The recipient creates their login credentials.
9. The account is created through the invitation-based onboarding workflow.

### 4.2 Invitation Features

- Hierarchical invitation permissions.
- Email-based invitation delivery.
- Token-based invitation verification.
- Time-limited invitation validity.
- Expiration handling.
- Controlled account provisioning.
- Dedicated invitation database schema.
- Middleware-based invitation validation.

This mechanism provides a controlled user onboarding process while maintaining institutional role hierarchy.

---

## 5. Functional Modules

### 5.1 Student Lifecycle & Enrollment Management

Handles student admission and enrollment workflows.

- Student registration and applicant information management.
- Enrollment application submission.
- Enrollment application review.
- Eligibility verification.
- Enrollment approval and rejection by administrators.
- Student profile management.
- Academic information management.
- Student-specific dashboard.

### 5.2 Administrative Management

Provides centralized administrative operations.

- Student record management.
- Enrollment application processing.
- Student eligibility verification.
- Admission approval and rejection.
- Administrative dashboards.
- Monitoring of academic and student information.

### 5.3 HOD & Department Management

Provides departmental control over academic resources and operations.

- Teacher and faculty management.
- Department management.
- Subject creation and management.
- Subject allocation.
- Faculty responsibility management.
- Timetable creation and maintenance.
- Lecture scheduling and coordination.
- Examination scheduling.
- Examination hall management.
- Examination-related notifications.

### 5.4 Faculty & Teacher Management

Provides faculty members with tools to manage teaching activities.

- Faculty-specific dashboards.
- Assigned timetable access.
- Lecture session management.
- Lecture requests.
- Attendance recording and management.
- Academic activity records.
- Access to relevant departmental information.

### 5.5 Lecture Management & Academic Transparency

Maintains structured records of scheduled lectures and related academic activities.

- Lecture session creation and management.
- Lecture request tracking.
- Lecture activity records.
- Attendance association with lecture sessions.
- Centralized lecture information for relevant academic roles.

### 5.6 Attendance Management

Provides functionality for maintaining and monitoring attendance records.

- Faculty-side attendance management.
- Lecture attendance tracking.
- Student attendance visibility.
- Attendance records associated with academic activities.
- Attendance-related academic information.

### 5.7 Timetable Management

Supports departmental scheduling and faculty coordination.

- Timetable creation and maintenance.
- Lecture scheduling.
- Subject and faculty allocation.
- Faculty schedule access.
- Departmental timetable management.

### 5.8 Examination Management

Provides a centralized examination coordination workflow.

- Examination record management.
- Examination scheduling.
- Examination hall management.
- Hall booking and allocation.
- Examination-related academic information.
- Notifications related to examination scheduling and management.

### 5.9 Student Academic Performance Monitoring

Provides students with visibility into their academic progress.

- Subject-wise academic performance information.
- Attendance monitoring.
- Academic progress tracking.
- Identification of subjects requiring additional attention.
- Student-specific academic dashboards.

---

## 6. Database Architecture

The application uses **MongoDB** as its database and **Mongoose** as its Object Data Modeling (ODM) library.

Mongoose schemas provide structured document definitions and an abstraction layer for database interactions.

### 6.1 Domain-Oriented Data Models

| Model Domain | Responsibilities |
|---|---|
| Admin | Course, hall, and slot management |
| Faculty | Faculty attendance, lecture attendance, lecture requests, and lecture sessions |
| HOD | Department, examination, hall booking, subject, and timetable management |
| Students | Applicant information, enrollment, and student records |
| Authentication | Login, user, session, OTP, and invitation records |
| Shared | Activity and common academic records |

### 6.2 Database Design Concepts

- Schema-based document modeling.
- Mongoose models for database operations.
- Domain-oriented model organization.
- Dedicated schemas for authentication and user provisioning.
- References between related academic entities where required.
- Centralized database connectivity through configuration modules.

---

## 7. Project Structure

```text
College-Erp/
│
├── config/
│   ├── dbClient.js
│   ├── env.js
│   ├── sendMail.js
│   └── sendOtp.js
│
├── controller/
│   ├── admin.js
│   ├── faculty.js
│   ├── login.js
│   ├── logout.js
│   ├── student.js
│   └── teacher.js
│
├── middleware/
│   ├── auth.js
│   ├── validate.js
│   └── verifyInviteToken.js
│
├── model/
│   ├── admin/
│   ├── faculty/
│   ├── hod/
│   ├── students/
│   ├── userSchema.js
│   ├── sessionSchema.js
│   ├── otpSchema.js
│   ├── invitationSchema.js
│   └── ...
│
├── public/
│   ├── assets/
│   ├── js/
│   │   ├── admin/
│   │   ├── faculty/
│   │   ├── hod/
│   │   └── students/
│   └── style.css
│
├── routes/
│   └── reportCardRoutes.js
│
├── utils/
│   └── hash.js
│
├── validators/
│   └── validationSchema.js
│
├── views/
│   └── *.ejs
│
├── app.js
├── package.json
└── .env.example
```

---

## 8. Installation & Configuration

### Prerequisites

- Node.js
- npm
- MongoDB instance (local or cloud-hosted)

### Step 1: Clone the Repository

```bash
git clone https://github.com/Zoyakhan8/College-Erp.git
cd College-Erp
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the required environment variables, including:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret
```

Add any additional email, OTP, or application-specific configuration required by the project.

**Never commit actual credentials, API keys, database URLs, or private environment files to version control.**

### Step 4: Start the Application

Run the application using the scripts defined in `package.json`.

```bash
npm start
```

For development, if a development script is configured:

```bash
npm run dev
```

---

## 9. Engineering Principles

| Principle | Implementation |
|---|---|
| Separation of Concerns | MVC-based application structure |
| Modularity | Separate routes, controllers, middleware, and models |
| Authentication | JWT and session-based mechanisms |
| Authorization | Role-based access control |
| Password Security | Argon2 password hashing |
| Data Persistence | MongoDB with Mongoose |
| Reusability | Shared Express middleware and utility functions |
| Validation | Dedicated request validation layer |
| Maintainability | Domain-oriented database model organization |
| Server-Side Rendering | Dynamic EJS templates |
| Controlled Onboarding | Hierarchical invitation-based registration |

---

## 10. Project Objective

The objective of this project is to develop a centralized academic management platform that reduces fragmented administrative operations and improves coordination between institutional roles.

By integrating student lifecycle management, departmental operations, faculty management, attendance, lecture scheduling, examination coordination, and academic performance monitoring, the application provides a unified system for managing college workflows.

The project demonstrates the development of a database-driven web application involving:

- Server-side application architecture.
- Route-based request handling.
- Authentication and authorization workflows.
- Argon2-based password hashing.
- Email-based verification and account provisioning.
- Database schema design and persistence.
- Dynamic server-side rendering.
- Multi-role academic workflow management.

---

## 11. Author

**Zoya Khan**

- GitHub: [Zoyakhan8](https://github.com/Zoyakhan8)
- LinkedIn: [Zoya Khan](https://www.linkedin.com/in/zoya-khan-b3a902388/)

---

*Developed using Node.js, Express.js, MongoDB, Mongoose, EJS, and Argon2.*
