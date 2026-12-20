# GradeGoal

Install Node.js LTS from https://nodejs.org if needed. Open the extracted GradeGoal folder in VS Code. In Terminal → New Terminal run:

    npm ci
    npm test
    npm start

Open http://localhost:3000 and click Try an example. You should see 89.29% current, 91.67% needed and 88% projected. Change the slider and reload to check browser saving. Clear all removes the saved course. Press Ctrl+C in the terminal to stop. After npm ci you can also press F5 in VS Code.

Use percentages with up to two decimal places. Blank means ungraded. The required score is rounded up and applies to the weighted average of all remaining assessments. No curves or extra credit.

The public folder contains the HTML, CSS and browser logic. server.js receives POST /api/calculate and returns the results from grades.js. Browser storage is the advanced feature for one student.

For the assignment, push the project files to a public GitHub repository and import it into Vercel using the free plan. Use the folder containing server.js as the project root. Verify the example and /api/health on the public URL and confirm a new push redeploys. Include the repository, app and demo video links in your report.
