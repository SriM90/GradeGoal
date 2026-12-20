# GradeGoal

GradeGoal calculates your current weighted average, the score you need to reach a target, and your projected final grade.

[Open GradeGoal](https://grade-goal.vercel.app)

## Try the planner

1. Choose **Try an example**. The current average is **89.29%**. Reaching 90% takes **91.67%** on the final.
2. Move the **What if?** slider from 85% to 95%. The projected grade goes from **88%** to **91%**.
3. Reload the page to restore the course. **Clear all** removes the saved course from this browser.

For your own course, enter weights that add up to 100%. Leave ungraded scores blank and enter zero for work that received a zero. Use up to two decimal places. If several assessments are ungraded, the required score is their weighted average, rounded up to the next hundredth. The planner excludes curves and extra credit.

Saved courses stay in the browser on the device where you entered them. The Express server calculates grades without storing them.

## Run locally

Install [Node.js LTS](https://nodejs.org/) and run these commands in the project folder.

```sh
npm ci
npm test
npm start
```

Open [localhost:3000](http://localhost:3000). Press Ctrl+C to stop the server. In VS Code you can also press F5 after installing dependencies.

## Deployment

Vercel builds the Express app from the repository root on pushes to `main`. The browser files are in `public/`. The `POST /api/calculate` route in `server.js` uses `grades.js` to validate inputs and compute the results. The [health endpoint](https://grade-goal.vercel.app/api/health) returns `{"status":"ok"}` when the API is running.

For the class report, include the [GitHub repository](https://github.com/SriM90/GradeGoal), the [live planner](https://grade-goal.vercel.app), and the demo video link.
