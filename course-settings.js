const courseSettings = {
  language: "en",
  name: "Laurea University of Applied Sciences",
  siteUrl: "https://dipaish.github.io/programming-24/",
  githubUrl: "https://github.com/dipaish/programming-24",
  subtitle: "Fundamentals of Programming - Python",
  slug: "laurea-python-laurea-spring-2025-Katja-Deepak",
  organizationName: "laurea",
  tmcCourse: "python-laurea-spring-2025-Katja-Deepak",
  quizzesId: "0a8162e8-133a-4fa8-b619-4125cb92c6e0",
  tmcOrganization: "laurea",
  bannerPath: "banner.svg",
  showExerciseDescriptionWhenNotLoggedIn: true,
  // Show the reference solutions of the in-browser practice tasks to students
  showPracticeSolutions: false,
  // Recording practice-task scores (see docs/scores-setup.md).
  // The web API key comes from the GATSBY_FIREBASE_API_KEY build variable: a
  // GitHub Actions secret for the live site, .env.development locally.
  // Without it, score recording is turned off.
  firebase: {
    apiKey: process.env.GATSBY_FIREBASE_API_KEY || "",
    authDomain: "python-course-scores-75eu.firebaseapp.com",
    projectId: "python-course-scores-75eu",
    appId: "1:74859316657:web:8fb346235e71e291f5e990",
  },
  // Identifies this course in the shared Firebase project. Use a different
  // ID for every course (and every course run) that uses the same project.
  scoresCourseId: "python-fundamentals-2026",
  courseVariants: [
    // {
    //   tmcOrganization: "hbc",
    //   tmcCourse: "python-TVT24Eng"
    // },
    // {
    //   tmcOrganization: "insviladegracia",
    //   tmcCourse: "python-viladegracia-2024"
    // },
    // {
    //   tmcOrganization: "hbc",
    //   tmcCourse: "python-TVT21A",
    //   // quizzesId: "5c89b9b6-b8a6-4079-8c4f-a4bbc80b66a4",
    // },
  ],
}

module.exports = courseSettings
