# Code Circuit Education

<p align="center">
  <img src="https://img.shields.io/badge/Code%20Circuit-Education-blue?style=for-the-badge" alt="Code Circuit Education" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Firebase-Backend-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Deployed-Vercel-black?style=for-the-badge&logo=vercel" alt="Vercel" />
</p>

<p align="center">
  <strong>Latest Jobs, Results, Government Updates & Education News</strong>
</p>

<p align="center">
  A modern education and information platform designed to make important educational resources, career opportunities, government updates, and the latest news accessible in one place.
</p>

<p align="center">
  <a href="https://code-circuit-education.vercel.app/">Live Website</a> •
  <a href="https://github.com/mrdhirajpathak/Code-Circuit-Education">GitHub Repository</a> •
  <a href="https://github.com/mrdhirajpathak">Developer Profile</a>
</p>

---

## 📌 About The Project

**Code Circuit Education** is a web-based educational information platform built to help students and job seekers stay informed about important opportunities and updates.

The platform aims to bring educational resources, government job notifications, examination results, admit cards, scholarship information, government schemes, and education-related news together in a single destination.

Instead of visiting multiple websites to find relevant information, users can access organized and regularly managed updates through one platform.

The project focuses on accessibility, responsive design, content management, and a reliable backend architecture.

## 🎯 Project Objectives

- Provide students with easy access to educational information.
- Help job seekers discover the latest government job opportunities.
- Make examination results and admit card updates easier to find.
- Share scholarship opportunities and government schemes.
- Publish important educational and career-related news.
- Provide an organized content management system.
- Deliver a responsive and user-friendly browsing experience.

## ✨ Key Features

### 1. Educational Information
- Educational updates and announcements.
- Important academic information.
- Student-focused resources and notifications.

### 2. Government Job Updates
- Latest government job notifications.
- Recruitment-related information.
- Application and eligibility details.

### 3. Results & Admit Cards
- Examination result updates.
- Admit card notifications.
- Important examination announcements.

### 4. Scholarships & Government Schemes
- Scholarship opportunities.
- Government welfare schemes.
- Important eligibility and application information.

### 5. Education & Career News
- Latest education-related news.
- Career and employment updates.
- Important announcements and developments.

### 6. Content Management
- Centralized content management using Firebase.
- Organized post and category management.
- Administrative controls for managing website content.
- Website settings management.

### 7. Responsive User Interface
- Modern and clean user interface.
- Responsive layouts for different screen sizes.
- Easy navigation and accessible content presentation.

### 8. Security & Access Control
- Firebase Authentication integration.
- Firestore security rules.
- Role-based administrative access.
- Restricted write operations for public users.
- Validation of sensitive database operations.

## 🛠️ Technology Stack

The project uses modern frontend technologies and Firebase-powered backend services.

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| TypeScript | Type safety and maintainability |
| Vite | Development server and build tooling |
| Tailwind CSS 4 | UI styling |
| Firebase | Backend services |
| Cloud Firestore | Database and content management |
| Firebase Authentication | User authentication |
| React Router | Application routing |
| Lucide React | Icons |
| Motion | UI animations |
| Express.js | Server-side functionality |
| Google GenAI SDK | Generative AI integration dependency |
| Vercel | Deployment and hosting |
| Cloudinary | Image hosting and media management |

## 🏗️ Application Architecture

The application follows a modern web architecture:

1. **Frontend:** React and TypeScript provide the user interface and application functionality.
2. **Routing:** React Router handles navigation between application pages.
3. **Backend Services:** Firebase provides authentication and database functionality.
4. **Database:** Cloud Firestore manages website content, categories, administrative records, and settings.
5. **Media Management:** Cloudinary is used for image hosting and media management.
6. **Security:** Firestore Security Rules enforce access permissions and data validation.
7. **Deployment:** Vercel hosts the production application.

## 🔐 Security Implementation

Security is an important part of Code Circuit Education.

The project includes Firestore security rules designed to protect sensitive application data and prevent unauthorized modifications.

Security considerations include:

- Restricting administrative operations to authorized administrators.
- Preventing unauthorized post creation and modification.
- Validating database document IDs and data structures.
- Protecting website settings from unauthorized changes.
- Preventing privilege escalation and administrator impersonation.
- Restricting public users to permitted operations.
- Maintaining controlled access to administrative records.

For additional technical details, see [`firestore.rules`](./firestore.rules) and [`security_spec.md`](./security_spec.md).

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js (LTS version recommended)
- npm
- Git
- A Firebase project with the required services configured

### 1. Clone the Repository

```bash
git clone https://github.com/mrdhirajpathak/Code-Circuit-Education.git
```

### 2. Navigate to the Project Directory

```bash
cd Code-Circuit-Education
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

Set up your Firebase project and configure the required Firebase credentials and application settings according to the project's configuration files.

Ensure that the required Firebase services and Firestore Security Rules are configured correctly.

Do not commit private API keys, service account credentials, or other sensitive configuration values to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### 6. Build for Production

```bash
npm run build
```

### 7. Preview Production Build

```bash
npm run preview
```

### 8. Run TypeScript Checks

```bash
npm run lint
```

## 📁 Important Repository Files

| File | Description |
|---|---|
| `src/` | Application source code |
| `package.json` | Project dependencies and scripts |
| `package-lock.json` | Dependency lock file |
| `index.html` | Main HTML entry point |
| `vite.config.ts` | Vite configuration |
| `tsconfig.json` | TypeScript configuration |
| `firestore.rules` | Firestore security rules |
| `security_spec.md` | Security specification |
| `firebase-blueprint.json` | Firebase project blueprint |
| `vercel.json` | Vercel deployment configuration |
| `metadata.json` | Project metadata |

## 🚀 Deployment

Code Circuit Education is deployed using Vercel.

**Live Website:** https://code-circuit-education.vercel.app/

To deploy your own instance:

1. Fork or clone the repository.
2. Import the project into Vercel.
3. Configure the required project settings and environment variables.
4. Connect and configure your Firebase project.
5. Deploy the application.

For future updates, push your changes to the connected GitHub branch and let Vercel handle the deployment.

## 🔮 Future Improvements

Potential areas for further development include:

- Advanced search and filtering.
- Personalized educational notifications.
- Improved content discovery.
- Bookmarking important updates.
- Enhanced SEO and performance optimization.
- Additional student-focused resources.
- Better content categorization and organization.

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to contribute:

1. Fork this repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes.
5. Submit a Pull Request.

Please ensure that your contributions follow the project's coding practices and security requirements.

## 👨‍💻 Author

**Dhiraj Kumar Pathak**

B.Tech Computer Science & Engineering Student | Developer

- GitHub: [@mrdhirajpathak](https://github.com/mrdhirajpathak)
- Project: [Code Circuit Education](https://github.com/mrdhirajpathak/Code-Circuit-Education)
- Live Website: [code-circuit-education.vercel.app](https://code-circuit-education.vercel.app/)

## 📄 License

No license has currently been specified for this repository. Please contact the repository owner regarding usage and distribution permissions.

---

<p align="center">
  <strong>Code Circuit Education</strong>
  <br />
  Making Educational Information Accessible to Everyone.
  <br /><br />
  Made with ❤️ by Dhiraj Kumar Pathak
</p>
