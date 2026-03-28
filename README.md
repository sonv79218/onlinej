# Mini Online Judge (University Project)

This project is a complete mini coding exam system using:

- Frontend: React + Vite
- Backend: Firebase Authentication + Firestore
- Code execution: Judge0 API

## 1) Features Implemented

- Email/password login + register with Firebase Authentication
- User role in Firestore (`user` or `admin`)
- Problem management with Firestore `problems` collection
- Problem list page and problem detail page
- Code submission page with language selection and textarea editor
- Judge0 integration (`wait=true`) to return stdout/stderr/status
- Submission history stored in Firestore `submissions` and shown in UI
- Admin panel for create/edit/delete problems
- Route protection and admin-only route guard

## 2) Route Map

- `/login`
- `/problems`
- `/problem/:id`
- `/submit`
- `/admin`

## 3) Project Structure

```text
src/
	components/
		Navbar.jsx
		ProblemForm.jsx
		ProtectedRoute.jsx
		SubmissionHistory.jsx
	context/
		authContext.js
		AuthContext.jsx
		useAuth.jsx
	pages/
		Admin.jsx
		Login.jsx
		ProblemDetail.jsx
		Problems.jsx
		Submit.jsx
	services/
		authService.js
		firebase.js
		judge0Service.js
		problemService.js
		submissionService.js
	App.css
	App.jsx
	index.css
	main.jsx
```

## 4) Firestore Collections

### `users` collection

Document ID: `uid`

```json
{
	"email": "student1@university.edu",
	"role": "user",
	"createdAt": "serverTimestamp"
}
```

For admin account, set:

```json
{
	"role": "admin"
}
```

### `problems` collection

```json
{
	"title": "Sum Two Numbers",
	"description": "Read 2 integers and print their sum.",
	"input_example": "2 3",
	"output_example": "5",
	"createdAt": "serverTimestamp",
	"updatedAt": "serverTimestamp"
}
```

### `submissions` collection

```json
{
	"userId": "firebase_uid",
	"problemId": "firestore_problem_id",
	"code": "print(sum(map(int, input().split())))",
	"output": "5",
	"status": "Accepted",
	"createdAt": "serverTimestamp"
}
```

## 5) Firebase Setup

1. Create a Firebase project.
2. Enable Authentication > Sign-in method > Email/Password.
3. Create Firestore database.
4. Copy `.env.example` to `.env` and fill values.

Example `.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_JUDGE0_BASE_URL=https://ce.judge0.com
```

## 6) Firestore Security Rules (Starter)

Use stricter rules in production. For demo/testing:

```txt
rules_version = '2';
service cloud.firestore {
	match /databases/{database}/documents {
		match /users/{userId} {
			allow read, write: if request.auth != null && request.auth.uid == userId;
		}

		match /problems/{problemId} {
			allow read: if request.auth != null;
			allow write: if request.auth != null &&
				get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin";
		}

		match /submissions/{submissionId} {
			allow create: if request.auth != null;
			allow read: if request.auth != null && request.auth.uid == resource.data.userId;
			allow update, delete: if false;
		}
	}
}
```

## 7) Run Locally

```bash
npm install
npm run dev
```

Then open the URL shown by Vite (usually `http://localhost:5173`).

## 8) Judge0 Integration Notes

- Integration is in `src/services/judge0Service.js`.
- It uses `POST /submissions?wait=true`.
- Returned result is normalized into:
	- `output`
	- `stdout`
	- `stderr`
	- `compileOutput`
	- `status`

This keeps page logic simple and readable for student projects.
