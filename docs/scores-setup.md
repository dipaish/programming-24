# Setting up score recording

Students sign in with their **GitHub account**, and every practice task they solve is saved to a free [Firebase](https://firebase.google.com/) project. Teachers see the scores on the `/teacher` page of the course site and can export them as CSV. Nothing is needed from the school's IT.

Until the steps below are done, the site works as before: students practise without signing in and nothing is recorded.

## Several courses, one Firebase project

One Firebase project can serve all your courses. Each course site has its own `scoresCourseId` in `course-settings.js`, and results are stored separately per course:

```
courses/{scoresCourseId}                 course name and its teachers
courses/{scoresCourseId}/results/{uid}   one document per student
```

Each course has its own teacher list, managed on that course's `/teacher` page. The **admins** listed in `firestore.rules` can see and manage every course.

For a new course (or a new run of the same course), copy the site, change `scoresCourseId`, keep the same `firebase` settings, and add the new site's domain to Firebase's authorized domains if it differs.

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com/> and choose **Create a project** (for example `python-course-scores`). Google Analytics is not needed.
2. Open **Build → Firestore Database → Create database**. Choose a location in the EU (for example `europe-north1`) and start in **production mode**.
3. Open **Project settings → General → Your apps**, add a **Web app** (`</>`), and copy the values `apiKey`, `authDomain`, `projectId` and `appId`.

## 2. Allow GitHub sign-in

1. In Firebase, open **Build → Authentication → Get started → Sign-in method → GitHub**, switch it on, and copy the **callback URL** it shows, like `https://python-course-scores.firebaseapp.com/__/auth/handler`. Keep the page open.
2. On GitHub, open **Settings → Developer settings → OAuth Apps → New OAuth App** (<https://github.com/settings/applications/new>):
   - Application name: `Python course`
   - Homepage URL: `https://dipaish.github.io/programming-24/`
   - Authorization callback URL: the callback URL from Firebase
3. Copy the **Client ID**, then press **Generate a new client secret** and copy the secret.
4. Back in Firebase, paste the client ID and secret into the GitHub provider and **Save**.
5. In **Authentication → Settings → Authorized domains**, add `dipaish.github.io`.

## 3. Publish the security rules

1. In [`firestore.rules`](../firestore.rules), the admin list holds GitHub **user IDs** (numbers, which unlike usernames never change). Find an ID at `https://api.github.com/users/<username>` (the `id` field).
2. Publish the rules: either paste the file into **Firestore Database → Rules** and press **Publish**, or run

   ```sh
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project python-course-scores-75eu
   ```

The rules let each student read and write only their own results, let each course's teachers read that course's results, and let admins manage all courses.

A student's results document holds their solved tasks and their reading progress: the pages they have read and the last page they read. Because these are saved in the account, they follow a signed-in student to every device. Publish the rules again whenever `firestore.rules` changes. Until the new rules are published, solved tasks still sync, but reading progress stays in each browser.

After signing in, students are asked to type in their first and last name, because many GitHub profiles have no name or only a nickname. They can change it later on the My progress page. The teacher page shows this name. A student who hasn't given one is shown by their GitHub name, marked "(GitHub name)". The CSV export has both names.

Firebase is loaded only for students who sign in: on a device where they have signed in before, or when they point at or move to a Sign in button. Visitors who only read the material don't contact Google.

Tell students what is saved. The site has a Privacy page, [`data/privacy.md`](../data/privacy.md), that describes exactly this. Fill in the places marked TO FILL IN (who is responsible, a contact, how long results are kept), check it with your data protection officer, and set `hidden: false`. The page and its link in the footer then appear on the live site.

## 4. Turn it on in the course site

1. Fill in `authDomain`, `projectId` and `appId` in `course-settings.js`, and set `scoresCourseId`.
2. Store the **web API key** as a repository secret, so it isn't kept in the repo:

   ```sh
   gh secret set GATSBY_FIREBASE_API_KEY --repo dipaish/programming-24
   ```

   (paste the `apiKey` value when asked), or add it under the repository's **Settings → Secrets and variables → Actions**. The deploy workflow passes it to the build. Without it, the site builds with score recording off.
3. For local development, put the same key in a `.env.development` file in the repo folder (it is gitignored):

   ```
   GATSBY_FIREBASE_API_KEY=AIza...
   ```

4. **Restrict the key** in the [Google Cloud console](https://console.cloud.google.com/apis/credentials) → the "Browser key (auto created by Firebase)" → **Application restrictions: Websites**, and add `https://dipaish.github.io/*`, `http://localhost:8000/*` and `https://<project-id>.firebaseapp.com/*`.

The key still ends up in the built site, because every Firebase web app must send it to the browser, so it isn't truly secret. The website restriction stops other sites from using it, and the security rules protect the data. The GitHub client secret stays only in Firebase.

## 5. Add teachers

Open `https://dipaish.github.io/programming-24/teacher`, sign in with an admin's GitHub account, press **Load results**, and add other teachers by their GitHub username under **Teachers of this course**.

## How the scores work

- Ask students to sign in with the same GitHub account they use for their assignments. The teacher page and CSV show each student's GitHub username, name and email (when public on GitHub).
- A task counts when all its checks pass. The solution code is stored with it.
- Tasks solved before signing in are saved to the account at the next sign-in, and progress follows the student to other devices.
- The checks run in the student's browser, so a skilled student could fake a result. On the teacher page, **Re-check solutions** runs every stored solution again, and the **Verified** column counts only code that really passes. Use the verified numbers for grading.
- Click a student's name to read their solutions.
