# Student Portal

Campus portal built with React, Express and MongoDB. Students can register with an @nitt.edu address, list books, report lost or found items, share notes and submit placement experiences. Admins can moderate listings and block or unblock students.

## Local development

Use Node 22, npm and MongoDB running on 127.0.0.1 port 27017. From the repository root on macOS or Linux, run the following commands once to install dependencies and create the local configuration.

```sh
(cd foundit-frontend && npm ci --legacy-peer-deps)
cd foundit-backend
npm ci --legacy-peer-deps
node -e "const fs=require('fs');fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('JWT_SECRET_KEY=', 'JWT_SECRET_KEY='+require('crypto').randomBytes(32).toString('hex')),{flag:'wx'})"
```

In the backend directory start both servers with `npm run both`. Open http://localhost:3000. The API runs on port 8000. Use a dummy @nitt.edu email, a unique 10-digit test number and a small PNG or JPEG. Open the one-time verification link printed by the backend within 30 minutes. To test the admin UI, set ADMIN_EMAIL to a dummy @nitt.edu address before registering that account and restart the backend.

Keep local verification private. With NODE_ENV=development and LOCAL_MAIL=console, links appear in the terminal, profile pictures use a placeholder and listing images stay on disk. No email is delivered. Use a separate database for real users. For email delivery turn off LOCAL_MAIL and configure SMTP_USER and SMTP_PASS for the Gmail sender, plus the Cloudinary settings in .env.example. Do not commit .env, user content, or terminal output.

## Checks

From foundit-frontend run `CI=true npm test -- --runInBand` and `npm run build`. The browser uses REACT_APP_API_URL when set, otherwise http://localhost:8000. Use PORTAL_URL in the backend for links to the frontend.
