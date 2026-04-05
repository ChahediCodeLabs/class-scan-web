# ClassScan - Full Deployment Guide

This guide covers deploying both the React frontend and Flask API for your ClassScan application.

## Architecture Overview

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│                 │         │                  │         │                 │
│  React Frontend │◄───────►│   Flask API      │◄───────►│    Firebase     │
│   (Lovable)     │         │  (Railway/etc)   │         │  (Database +    │
│                 │         │                  │         │   Storage)      │
└─────────────────┘         └──────────────────┘         └─────────────────┘
```

## Part 1: Deploy Flask API

### Step 1: Get Firebase Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `classscan-4fc7a`
3. Click Settings (⚙️) → Project Settings → Service Accounts
4. Click "Generate New Private Key" button
5. Save the JSON file as `serviceAccountKey.json` in the `flask-api` folder

⚠️ **IMPORTANT**: Never commit this file to git!

### Step 2: Choose Deployment Platform

#### Option A: Railway.app (Recommended)

**Why Railway?**
- Free tier available
- Automatic HTTPS
- Easy deployment
- Good for Python apps

**Steps:**
1. Sign up at [railway.app](https://railway.app/)
2. Click "New Project" → "Deploy from GitHub"
3. Connect your GitHub repository
4. Select the repository
5. Railway will auto-detect it's a Python app
6. Add environment variable in Railway dashboard:
   - Upload your `serviceAccountKey.json` content as a secret
7. Deploy! You'll get a URL like: `https://classscan-production.up.railway.app`

#### Option B: Render.com

1. Sign up at [render.com](https://render.com/)
2. New → Web Service
3. Connect GitHub repo
4. Configure:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`
5. Add environment variables
6. Deploy

#### Option C: Heroku

1. Install [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)
2. Login: `heroku login`
3. Create app: `heroku create classscan-api`
4. Deploy:
   ```bash
   cd flask-api
   git init
   git add .
   git commit -m "Initial commit"
   heroku git:remote -a classscan-api
   git push heroku main
   ```

### Step 3: Test Your API

Once deployed, test your API:

```bash
# Replace with your actual URL
curl https://your-api-url.com/health
```

You should get: `{"status":"healthy"}`

## Part 2: Connect Frontend to API

### Update React App

1. The React app is already integrated with Firebase directly
2. You need to update the `Attendance.tsx` and `ClassDetail.tsx` files to call your Flask API

#### Update `src/pages/ClassDetail.tsx`

Find the TODO comment around line 63 and replace it with:

```typescript
// Process image with Flask API to get encodings
const API_URL = 'https://your-flask-api-url.com'; // Replace with your actual URL

const response = await fetch(`${API_URL}/encode-student`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ imageUrl })
});

const result = await response.json();

if (!result.success) {
  toast.error(result.error || 'Failed to process face');
  setLoading(false);
  return;
}

const encodings = result.encodings;
```

#### Update `src/pages/Attendance.tsx`

Find the TODO comment around line 55 and replace the simulated code with:

```typescript
// Send to Flask API for face recognition
const API_URL = 'https://your-flask-api-url.com'; // Replace with your actual URL

const response = await fetch(`${API_URL}/process-attendance`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    classImageUrl: imageUrl,
    students: students.map(s => ({
      id: s.id,
      name: s.name,
      encodings: s.encodings
    }))
  })
});

const result = await response.json();

if (!result.success) {
  toast.error(result.error || 'Failed to process attendance');
  setLoading(false);
  return;
}

const results = result.results.map((r: any) => {
  const student = students.find(s => s.id === r.id);
  return {
    ...student,
    isAbsent: r.isAbsent
  };
});
```

## Part 3: Firebase Configuration

Your Firebase is already configured with:
- Authentication (Email/Password + Google)
- Realtime Database
- Storage

### Database Structure

```
users/
  {userId}/
    classes/
      {classId}/
        name: "Math 101"
        createdAt: 1234567890
        students/
          {studentId}/
            name: "John Doe"
            imageUrl: "https://..."
            encodings: [0.123, -0.456, ...]
            totalAbsences: 5
```

### Security Rules

Make sure your Firebase Realtime Database rules allow authenticated access:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

## Part 4: Publishing Your React App

Your React app is hosted on Lovable! To publish:

1. Click the "Publish" button in Lovable (top right)
2. Your app will be live at: `https://your-project.lovable.app`
3. (Optional) Connect a custom domain in Settings

## Testing the Complete System

1. **Login**: Go to your published URL, create an account
2. **Create Class**: Add a new class (e.g., "Test Class")
3. **Add Students**: 
   - Add a student with a clear face photo
   - The Flask API will process the face and store encodings
4. **Take Attendance**:
   - Upload a class photo with multiple students
   - See the Pronote-style table with present/absent status

## Troubleshooting

### "Failed to process face"
- Check Flask API logs
- Ensure image has a clear, frontal face
- Verify Flask API is running

### "CORS Error"
- Flask API has CORS enabled for all origins
- In production, restrict CORS to your Lovable domain

### "Firebase Permission Denied"
- Check Firebase Authentication is working
- Verify database security rules
- Ensure user is logged in

### API is slow
- Face recognition is CPU-intensive
- Consider upgrading your Flask server plan
- Implement image compression before processing

## Next Steps

1. ✅ Deploy Flask API
2. ✅ Update React code with your API URL
3. ✅ Test with real photos
4. 📊 Monitor usage and performance
5. 🚀 Share with your users!

## Support

If you encounter issues:
1. Check Flask API logs in your deployment platform
2. Check browser console for frontend errors
3. Verify Firebase configuration
4. Test API endpoints individually

Good luck with your ClassScan deployment! 🎓
