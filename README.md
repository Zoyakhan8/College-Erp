# College ERP – College Management System

A comprehensive web-based College ERP system designed to centralize and streamline academic and administrative operations within a college.

Built using **Node.js, Express.js, MongoDB, Mongoose, and EJS**, the application provides a unified platform for administrators, Heads of Departments (HODs), faculty, teachers, and students.

The system covers student enrollment, faculty management, lecture scheduling, attendance tracking, timetable management, examination coordination, and student academic performance monitoring.

## Key Features

### 1. Authentication & Authorization

Implements a hybrid authentication and authorization system combining JWT-based authentication and session management.

- JWT (JSON Web Token) based authentication.
- Session creation and management.
- IP address tracking for session and access management.
- Role-based authorization for different user categories.
- Protected routes using authentication and authorization middleware.
- Password hashing for credential security.
- Request validation and access control.

### 2. Admin Management

Provides administrative control over student enrollment and institutional records.

- Manage student records.
- Review student enrollment applications.
- Approve or reject enrollment requests.
- Verify student eligibility.
- Access administrative dashboards.
- Manage and monitor academic information.

### 3. HOD Management

Enables Heads of Departments to coordinate departmental academic activities.

- Manage teachers and faculty.
- Manage subjects and departmental academic records.
- Assign subjects and manage academic responsibilities.
- Create and maintain faculty timetables.
- Schedule and coordinate examinations.
- Manage examination halls and bookings.
- Monitor lecture and attendance activities.
- Receive notifications related to examination scheduling and management.

### 4. Faculty & Teacher Management

Provides faculty members with tools to manage their academic responsibilities.

- View assigned schedules and lecture information.
- Manage lecture sessions.
- Record and track lecture attendance.
- Submit lecture requests.
- Maintain lecture-related academic records.
- Access faculty-specific dashboards.

### 5. Student Portal

Allows students to access their academic information and monitor their progress.

- View personal academic information.
- Track attendance records.
- Monitor academic progress.
- View subject-wise performance.
- Identify subjects requiring improvement.
- Access examination-related information.

### 6. Lecture & Attendance Management

Maintains lecture and attendance records to improve academic transparency.

- Create and manage lecture sessions.
- Maintain lecture-related activity records.
- Track attendance associated with lecture sessions.
- Maintain records of lecture requests and activities.
- Provide visibility into lecture and attendance information.

### 7. Examination Management

Provides a centralized examination management workflow coordinated by HODs.

- Create and manage examination records.
- Coordinate examination scheduling.
- Manage examination halls and bookings.
- Maintain examination-related academic information.
- Notify HODs about examination scheduling activities.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime environment |
| Express.js | Backend web framework |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| EJS | Server-side templating engine |
| JavaScript | Backend and frontend application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive layouts |
| JWT | Token-based authentication |
| Express Sessions | Session management |
| Git & GitHub | Version control |

## Architecture

The application follows the **Model–View–Controller (MVC)** architectural pattern to maintain separation of concerns and organize application logic.

- **Model:** Mongoose schemas and models define data structures and handle database interactions.
- **View:** EJS templates render dynamic pages using server-side data.
- **Controller:** Handles business logic, processes incoming requests, and coordinates interactions between models and views.
- **Routes:** Defines application endpoints and maps requests to their respective controllers.
- **Middleware:** Handles authentication, authorization, request validation, and other request-processing operations.

## Project Structure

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
│   └── ...
│
├── public/
│   ├── assets/
│   ├── js/
│   └── style.css
│
├── routes/
│   └── reportCardRoutes.js
│
├── utils/
│
├── validators/
│
├── views/
│   └── *.ejs
│
├── app.js
├── package.json
└── .env.example
```

## Installation & Setup

### Prerequisites

- Node.js
- npm
- MongoDB database

### 1. Clone the repository

```bash
git clone https://github.com/Zoyakhan8/College-Erp.git
```

### 2. Navigate to the project directory

```bash
cd College-Erp
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory using `.env.example` as a reference.

Configure the required environment variables, including:

- MongoDB connection URL
- JWT secret
- Session secret
- Email configuration
- Other application-specific configuration

Use your own credentials and keep the `.env` file private.

### 5. Run the application

Start the application using the appropriate command defined in `package.json`.

For example, if the project uses `start`:

```bash
npm start
```

## Project Goals

The primary goal of this project is to develop a centralized college management platform that reduces manual administrative work and improves coordination between different academic departments.

By integrating student enrollment, faculty operations, lecture management, attendance tracking, examination scheduling, and academic performance monitoring, the system provides a unified approach to managing college activities.

## Author

**Zoya Khan**

- GitHub: [Zoyakhan8](https://github.com/Zoyakhan8)
- LinkedIn: [Zoya Khan](https://www.linkedin.com/in/zoya-khan-b3a902388/)

---

*Developed as a full-stack web development project using Node.js, Express.js, MongoDB, Mongoose, and EJS.*
