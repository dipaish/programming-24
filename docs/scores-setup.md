# Setting up score recording

Students can sign in with their school Microsoft account, and every practice task they solve is saved to a free [Firebase](https://firebase.google.com/) project. Teachers see the scores on the `/teacher` page of the course site and can export them as CSV.

Until the steps below are done, the site works as before: students practise without signing in and nothing is recorded.

You need about 20 minutes. **Step 2 may need your school's IT administrators**, because it registers an app in the school's Microsoft Entra ID.

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com/> and choose **Create a project** (for example `python-course-scores`). Google Analytics is not needed.
2. In the project, open **Build → Firestore Database → Create database**. Choose a location in the EU (for example `europe-north1`) and start in **production mode**.
3. Open **Project settings → General → Your apps**, add a **Web app** (`</>`), and copy the `firebaseConfig` values `apiKey`, `authDomain`, `projectId` and `appId`.

## 2. Allow Microsoft sign-in

1. In Firebase, open **Build → Authentication → Sign-in method → Add new provider → Microsoft**. Keep the page open: it shows a **redirect URI** like `https://python-course-scores.firebaseapp.com/__/auth/handler`.
2. In the [Microsoft Entra admin center](https://entra.microsoft.com/) (or ask IT), open **App registrations → New registration**:
   - Name: `Python course`
   - Supported account types: **Accounts in this organizational directory only**
   - Redirect URI: platform **Web**, the redirect URI from Firebase
3. In the new app registration, copy the **Application (client) ID** and the **Directory (tenant) ID**. Under **Certificates & secrets**, create a **client secret** and copy its **Value**.
4. Back in Firebase, paste the client ID and secret into the Microsoft provider and **Save**.
5. In Firebase **Authentication → Settings → Authorized domains**, add `dipaish.github.io`.

## 3. Publish the security rules

1. Open [`firestore.rules`](../firestore.rules) and replace the two example addresses with the teachers' sign-in email addresses (lowercase).
2. In Firebase, open **Firestore Database → Rules**, replace everything with the contents of the file, and press **Publish**.

The rules let each student read and write only their own results, and let only the listed teachers read everyone's.

## 4. Turn it on in the course site

Fill in `course-settings.js` and push to `main`:

```js
firebase: {
  apiKey: "AIza...",
  authDomain: "python-course-scores.firebaseapp.com",
  projectId: "python-course-scores",
  appId: "1:1234567890:web:abc123",
},
microsoftTenant: "the Directory (tenant) ID from step 2",
```

These values are not secret: Firebase web settings are always visible to the browser. Access is protected by the security rules and by sign-in being limited to the school's tenant.

## 5. Try it

1. Open a **Practice tasks** page, press **Sign in**, and solve a task. The result says it was saved to your account.
2. Open `https://dipaish.github.io/programming-24/teacher` with a teacher account and press **Load results**.

## How the scores work

- A task counts when all its checks pass. The solution code is stored with it.
- Tasks solved before signing in are saved to the account at the next sign-in, and progress follows the student to other devices.
- The checks run in the student's browser, so a skilled student could fake a result. On the teacher page, **Re-check solutions** runs every stored solution again, and the **Verified** column counts only code that really passes. Use the verified numbers for grading.
- Click a student's name to read their solutions.
