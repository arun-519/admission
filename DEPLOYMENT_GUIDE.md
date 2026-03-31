# 🚀 Free Deployment Guide

Deploying an application that uses a local database (`SQLite`) and local file storage (for image uploads) comes with a unique challenge on free hosting providers:

**The "Ephemeral Disk" Problem:**
Most free hosting platforms (like Render, Heroku) will put your app to "sleep" when no one is using it. When the app wakes up, **it gets a brand new hard drive**. This means your `database.db` and any images uploaded into the `images/` folder will be wiped out regularly.

Below are the two best ways to deploy this specific project for free, depending on your goals.

## Preparing the Project First
I have already updated your `package.json` to include a production start script (`"start": "npm run build && tsx server.ts"`) and made sure your server binds to the correct dynamic `PORT`.

The very first step for any deployment is **uploading your code to GitHub**.

1. Create a free account at [GitHub](https://github.com/).
2. Create a new repository.
3. Open your terminal in this project folder and run:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

---

## Option 1: Render.com (Easiest, but Data Resets)
Use Render if this is just a quick demo or a school project where you don't care if the database data gets deleted every few days.

1. Go to [Render.com](https://render.com) and sign in with GitHub.
2. Click **New +** and select **Web Service**.
3. Connect the GitHub repository you just created.
4. Fill in the following details:
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm run start`
   - **Instance Type:** `Free`
5. Click **Create Web Service**.

> **Note:** Render's free tier spins down after 15 minutes of inactivity. Next time someone visits, it will take ~45 seconds to wake up, and your previous database and uploaded images will be reset back to the default code state.

---

## Option 2: Fly.io (Keeps Data & Images permanently via free volume)
Fly.io requires a credit card to sign up to stop abuse, but they give you a free tier that allows attaching a 3GB permanent volume to keep your SQLite database and images permanently!

1. Sign up at [Fly.io](https://fly.io/).
2. Install the `flyctl` command line tool on your Windows machine by running this in PowerShell:
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```
3. Run `fly auth login` to sign in.
4. In your project folder, run `fly launch`. 
   - Fly will auto-detect the Node.js project.
   - It will ask if you want to tweak settings. Press **Yes**.
   - Make sure it provides an internal port mapped to `3000`.
   - **DO NOT** deploy just yet. Let it generate the `fly.toml` file.
5. We need to create a volume to store the data permanently. Run:
   ```bash
   fly volumes create my_data --size 1
   ```
6. Open the newly generated `fly.toml` file in your editor and add this section at the bottom so it mounts the volume exactly where your database and images live:
   ```toml
   [mounts]
     source = "my_data"
     destination = "/workspace"
   ```
7. Finally, deploy the app:
   ```bash
   fly deploy
   ```

Your app will be deployed, and your database + photos will remain permanently untouched!

---

### What about email and payments?
Your `.env` variables from local won't automatically transfer. Wherever you decide to host (Render or Fly), make sure to add your `EMAIL_USER`, `EMAIL_PASS`, and Razorpay keys as **Environment Variables** in their dashboards before running the app.
