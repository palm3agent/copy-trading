# Deployment Guide - Copy Trading Platform

This guide covers deploying the Copy Trading Platform to Vercel for production use.

## Prerequisites

- [Vercel account](https://vercel.com/signup) (free tier available)
- [GitHub account](https://github.com) (for Git integration)
- Git repository with your code pushed to GitHub

## Deployment Methods

### Method 1: Vercel Dashboard (Recommended for First Deployment)

This is the easiest method for first-time deployment.

#### Step 1: Push to GitHub

Ensure your code is pushed to a GitHub repository:

```bash
# If not already initialized
git remote add origin https://github.com/YOUR_USERNAME/copy-trading.git

# Push your code
git push -u origin main
```

#### Step 2: Import to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your GitHub repository
4. Configure project settings:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)
   - **Install Command**: `npm install` (auto-detected)

#### Step 3: Configure Environment Variables (Optional)

If you need environment variables, add them in the project settings:

- `NEXT_PUBLIC_TELEGRAM_WEBHOOK` - Webhook URL for Telegram notifications

**Note**: This MVP uses localStorage for all data, so no backend environment variables are required yet.

#### Step 4: Deploy

Click "Deploy" and wait for the build to complete (usually 1-2 minutes).

Your app will be deployed to: `https://your-project-name.vercel.app`

---

### Method 2: Vercel CLI

For subsequent deployments or if you prefer command-line tools.

#### Step 1: Install and Login

```bash
# Install Vercel CLI (if not already installed)
npm install -g vercel

# Login to Vercel
vercel login
```

Follow the prompts to authenticate via email or GitHub.

#### Step 2: Deploy

```bash
# From the project root directory
cd /Users/squire/forge-ecosystem/projects/copy-trading

# Deploy to production
vercel --prod
```

The CLI will:
1. Detect Next.js framework automatically
2. Upload your code
3. Run the build
4. Deploy to production

#### Step 3: Access Your Deployment

After deployment completes, the CLI will output:

```
✅ Production: https://your-project-name.vercel.app [copied to clipboard]
```

---

## Post-Deployment Configuration

### Custom Domain (Optional)

1. Go to your project in Vercel Dashboard
2. Navigate to **Settings** → **Domains**
3. Add your custom domain (e.g., `copytrading.yourdomain.com`)
4. Follow DNS configuration instructions

### Environment Variables

For production, you may want to add:

1. Go to **Settings** → **Environment Variables**
2. Add variables:
   - `NEXT_PUBLIC_TELEGRAM_WEBHOOK` - For Telegram notifications

**Important**: All environment variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

### Build Settings

Vercel auto-detects Next.js projects. Default settings are:

- **Framework**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`
- **Node Version**: 20.x (auto-detected from `package.json` engines field)

These should work without modification.

---

## Continuous Deployment

Once connected to GitHub, Vercel automatically deploys:

- **Production**: Every push to `main` branch
- **Preview**: Every pull request gets a preview URL

### Disable Auto-Deploy (Optional)

If you want manual control:

1. Go to **Settings** → **Git**
2. Toggle "Automatically build & deploy on push"

---

## Monitoring and Logs

### View Deployment Logs

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your project
3. Click on a deployment to view logs

### Analytics (Pro/Enterprise)

Vercel provides:
- Web Vitals monitoring
- Real-time analytics
- Error tracking

Available on paid plans.

---

## Troubleshooting

### Build Failures

**Error**: `Type error: ...`
**Solution**: Run `npm run build` locally to catch TypeScript errors before deploying

**Error**: `Module not found: ...`
**Solution**: Ensure all dependencies are in `package.json`, not just installed locally

### Runtime Errors

**Error**: `localStorage is not defined`
**Solution**: This shouldn't occur - all localStorage usage is wrapped in `typeof window` checks

**Error**: API routes not working
**Solution**: Verify routes are in `app/api/*/route.ts` format

### Slow Build Times

- Next.js 16 uses Turbopack which is very fast
- Average build time: 30-60 seconds
- If slower, check for large dependencies

---

## Production Enhancements

The current MVP uses client-side storage (localStorage). For production, consider:

### Backend Database

Replace localStorage with a database:

- **PostgreSQL** (via Vercel Postgres, Supabase, or Neon)
- **MongoDB** (via MongoDB Atlas)
- **Redis** (for caching)

### Authentication

Add user authentication:

- **NextAuth.js** - OAuth providers
- **Clerk** - Drop-in auth
- **Auth0** - Enterprise auth

### Payment Integration

Implement real payments:

- **Stripe API** - Credit card payments
- **Coinbase Commerce** - USDC payments
- **Web3 wallets** - On-chain transactions

### Notifications

Replace placeholders:

- **Resend** / **SendGrid** - Email notifications
- **Telegram Bot API** - Telegram notifications
- **Twilio** - SMS notifications

### Real-Time Data

Currently using WebSocket for Hyperliquid, polling for Polymarket:

- Consider websocket scaling (Pusher, Ably)
- Rate limiting for API calls
- Caching strategies

---

## Vercel Limits (Free Tier)

- **Bandwidth**: 100GB/month
- **Build minutes**: 6,000 minutes/month
- **Serverless function execution**: 100GB-hours
- **Edge function execution**: 500k requests

For most MVPs, this is sufficient. Upgrade to Pro ($20/month) if needed.

---

## Security Considerations

### Private Keys

**Never commit private keys to Git or deploy them as environment variables.**

For trading functionality:
- Use secure key management (Vault, AWS Secrets Manager)
- Or require users to input keys client-side (never sent to server)

### CORS Configuration

API routes are configured for same-origin requests. For external access:

```typescript
// In API routes
return NextResponse.json(data, {
  headers: {
    'Access-Control-Allow-Origin': 'https://yourdomain.com',
  },
});
```

### Rate Limiting

Consider adding rate limiting to API routes:

- Use Vercel Edge Config
- Or implement middleware rate limiting

---

## Deployment Checklist

Before deploying to production:

- [ ] Code pushed to GitHub
- [ ] `npm run build` succeeds locally
- [ ] Environment variables documented
- [ ] README.md updated
- [ ] Security review completed
- [ ] Domain name configured (if using custom domain)
- [ ] Monitoring/logging set up
- [ ] Backup strategy defined

---

## Support Resources

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js Documentation**: [nextjs.org/docs](https://nextjs.org/docs)
- **Vercel Discord**: [vercel.com/discord](https://vercel.com/discord)

---

## Rollback Procedure

If a deployment has issues:

1. Go to your project in Vercel Dashboard
2. Find the previous working deployment
3. Click "⋮" menu → "Promote to Production"

Or via CLI:

```bash
vercel rollback
```

---

## Cost Estimation

### Free Tier (Hobby)
- **Cost**: $0/month
- **Suitable for**: MVP, demos, personal projects
- **Limitations**: See "Vercel Limits" above

### Pro Tier
- **Cost**: $20/month
- **Includes**:
  - Unlimited bandwidth
  - Analytics
  - Priority support
  - Team collaboration

### Enterprise
- **Cost**: Custom pricing
- **Includes**:
  - SLA guarantees
  - Dedicated support
  - Advanced security features

---

## Next Steps After Deployment

1. **Test all features** on production URL
2. **Monitor logs** for errors
3. **Set up analytics** (Vercel Analytics or Google Analytics)
4. **Share with users** and gather feedback
5. **Plan backend migration** (database, auth, payments)

---

**Deployment Status**: Ready for deployment ✅

**Estimated Deployment Time**: 5-10 minutes (first time)

**Production URL**: Will be assigned after deployment (format: `your-project-name.vercel.app`)
