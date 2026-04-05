# Deployment Guide: Class-Scan-Web to Vercel

This guide provides the steps to deploy your React application from `class-scan-web` to Vercel via GitHub.

## 1. Verify `.gitignore`
We have checked your [`.gitignore`](file:///c:/classscan/class-scan-web/.gitignore) and it correctly excludes large and build folders. For extra safety, ensure it covers environment files:

### Recommended Update for `.gitignore`
Add these lines if you plan to use environment variables locally:
```gitignore
# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
```

## 2. Initialize Git and Push to GitHub
Follow these commands in your terminal after navigating to `class-scan-web`:

1.  **Initialize Git:**
    ```powershell
    cd c:\classscan\class-scan-web
    git init
    ```
2.  **Add and Commit Files:**
    ```powershell
    git add .
    git commit -m "initial commit: class-scan-web foundation"
    ```
3.  **Create a New GitHub Repository:**
    - Go to [github.com/new](https://github.com/new).
    - Name it `class-scan-web`.
    - Do **not** initialize with a README, license, or .gitignore.
4.  **Connect Local Repo to GitHub:** (Replace `YOUR_USERNAME` with your GitHub username)
    ```powershell
    git remote add origin https://github.com/YOUR_USERNAME/class-scan-web.git
    git branch -M main
    git push -u origin main
    ```

## 3. Deploy to Vercel
1.  **Log in to Vercel:** Go to [vercel.com](https://vercel.com) and log in with your GitHub account.
2.  **Add New Project:** Click "Add New" → "Project".
3.  **Import Repository:** Find `class-scan-web` in the list and click "Import".
4.  **Configure Project:**
    - Vercel should auto-detect **Vite** as the Framework Preset.
    - **Root Directory:** If you pushed the `class-scan-web` folder contents directly (as recommended in Step 2), keep this as `./`.
    - **Build Command:** `npm run build`
    - **Output Directory:** `dist`
5.  **Deploy:** Click "Deploy". Your site will be live in less than a minute!

---

> [!IMPORTANT]
> Ensure your `VITE_API_URL` (if you have one) is set in the **Environment Variables** section on Vercel after deploying, pointing to your Flask API.
