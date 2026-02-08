# Functional and Non-Functional Requirements
## Exam Management System

### 1. Functional Requirements

Functional requirements define the specific behaviors and functions of the system.

#### 1.1 Authentication & Authorization
*   **User Registration**: New users and administrators must be able to create an account by providing necessary details (Name, Email, Password).
*   **Login System**: Users and admins must be able to log in securely using their credentials.
*   **Role-Based Access Control (RBAC)**: 
    *   The system must distinguish between 'Admin' and 'User' roles.
    *   Admins have access to management dashboards.
    *   Users have access to exam-taking interfaces.
*   **Session Management**: The system must maintain user sessions securely using JSON Web Tokens (JWT) or similar mechanisms.

#### 1.2 Admin Module
*   **Dashboard Overview**: Admins should see a summary of system statistics (Total Users, Total Exams, Recent Activities).
*   **User Management**:
    *   Admins can view a list of all registered users.
    *   Admins can add, edit, or delete user accounts.
    *   Admins can manage user roles and permissions.
*   **Category Management**:
    *   Admins can create, update, and delete exam categories (e.g., "Mathematics", "Science").
*   **Question Management**:
    *   Admins can create, update, and delete questions.
    *   Support for multiple-choice questions (MCQs) with correct answer selection.
*   **Exam Management**:
    *   Admins can create new exams, setting titles, durations, and associating them with categories.
    *   Admins can add questions to specific exams.
    *   Admins can publish or unpublish exams.
*   **Reports & Results**:
    *   Admins can view detailed reports of user performance.
    *   Admins can filter results by user, exam, or date.
*   **Communication**:
    *   Admins can view and reply to messages sent by users via the "Contact Us" feature.

#### 1.3 User Module
*   **Profile Management**: Users can view and update their personal profile information.
*   **Exam Browsing**:
    *   Users can view a list of available exams.
    *   Users can filter exams by category or search by name.
*   **Exam Taking Interface**:
    *   Users can start an exam within a specified time limit.
    *   The interface must display a countdown timer.
    *   Users can navigate between questions (Next/Previous) if allowed.
    *   Users can submit the exam before the time expires.
    *   **Auto-Submit**: The exam must automatically submit when the timer reaches zero.
*   **Result Viewing**:
    *   Users receive immediate feedback (Score, Pass/Fail status) upon submission.
    *   Users can view a history of their past exam results.
*   **Help & Support**:
    *   Users can access a Help page for FAQs or guidance.
    *   Users can send messages/inquiries to the admin via a Contact form.

---

### 2. Non-Functional Requirements

Non-functional requirements define the system attributes such as reliability, efficiency, and security.

#### 2.1 Performance
*   **Response Time**: The system should respond to user interactions (e.g., clicking "Next Question") in under 1 second.
*   **Concurrency**: The backend should be able to handle multiple users taking exams simultaneously without data loss or significant lag.
*   **Scalability**: The database design and API architecture should allow for easy scaling to accommodate a growing number of users and exams.

#### 2.2 Security
*   **Data Encryption**: User passwords must be hashed (using Bcrypt) before storage in the database.
*   **Secure Communication**: All data transmission between client and server should occur over HTTPS (in production environments).
*   **Input Validation**: All user inputs must be validated on both the client and server sides to prevent SQL injection or NoSQL injection attacks.
*   **Token Security**: Authentication tokens (JWT) should have an expiration time to prevent unauthorized access from stale sessions.

#### 2.3 Usability
*   **User Interface (UI)**: The interface should be clean, intuitive, and consistent across the Admin and User portals.
*   **Responsive Design**: The application must be fully functional and visually appealing on various devices, including desktops, tablets, and mobile phones.
*   **Accessibility**: The system should aim to be accessible to users with disabilities, following basic accessibility standards (e.g., readable contrast, alt text).

#### 2.4 Reliability & Availability
*   **Uptime**: The system should aim for high availability (99.9% uptime) during business/exam hours.
*   **Data Integrity**: Exam results and user data must be stored reliably without corruption. Transactional integrity should be maintained during the exam submission process.
*   **Error Handling**: The system should provide informative error messages to users when something goes wrong (e.g., "Network error, please retry") rather than crashing.

#### 2.5 Maintainability
*   **Code Quality**: The codebase should follow standard coding conventions (CamelCase for JS, component-based structure for React) to facilitate easy maintenance.
*   **Documentation**: The code should be self-documenting where possible, with complex logic commented for future developers.
*   **Modularity**: The frontend and backend should be loosely coupled, communicating primarily via RESTful APIs.
