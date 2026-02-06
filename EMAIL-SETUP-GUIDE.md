# Email Setup Guide for Trip Planner Invites

## Current Situation
Right now, invitations are saved in the database but no actual emails are sent. Here are your options:

---

## Option 1: Configure Supabase Email (Easiest for Testing)

### For Development (Uses Supabase's built-in email)
1. Go to **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Make sure **"Enable email confirmations"** is ON
3. Emails will be sent from `noreply@mail.app.supabase.io`
4. **Limitation**: Only works for auth emails (signup, password reset), not custom invites

---

## Option 2: Set up Custom SMTP (Recommended for Production)

### Step 1: Get SMTP Credentials

**Using Gmail:**
1. Enable 2-factor authentication on your Google account
2. Go to Google Account → Security → App passwords
3. Generate an app password for "Mail"
4. Use these settings:
   - Host: `smtp.gmail.com`
   - Port: `587`
   - Username: `your-email@gmail.com`
   - Password: [Your app password]

**Using SendGrid (Better for production):**
1. Sign up at sendgrid.com (free tier: 100 emails/day)
2. Create an API key
3. Use these settings:
   - Host: `smtp.sendgrid.net`
   - Port: `587`
   - Username: `apikey`
   - Password: [Your SendGrid API key]

### Step 2: Configure in Supabase
1. Go to **Supabase Dashboard** → **Project Settings** → **Auth**
2. Scroll to **SMTP Settings**
3. Click **"Enable Custom SMTP"**
4. Enter your SMTP credentials
5. Set sender email and name
6. **Save**

### Step 3: Test Email Delivery
1. Try signing up a new user
2. Check if they receive the confirmation email
3. If not, check Supabase logs for errors

---

## Option 3: Deploy Edge Function (For Custom Invite Emails)

I've created a Supabase Edge Function file for you: `supabase/functions/send-invite/index.ts`

### Deploy the Edge Function:

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Deploy the function
supabase functions deploy send-invite
```

### Get your project ref:
Supabase Dashboard → Project Settings → General → Reference ID

### The function is already integrated in your invite dialog!
It will:
1. Try to send email via the Edge Function
2. Fall back to showing a manual invite link if email fails

---

## Option 4: Manual Invitation (Works Right Now!)

Your current setup already works for manual invitations:

1. User enters an email in the invite dialog
2. Invitation is saved to database
3. You share the signup link manually: `your-app-url/login`
4. When they sign up with that email, they're automatically added to the trip

**This works immediately with no email setup!**

---

## Troubleshooting

### Emails not being received?

1. **Check Supabase Auth settings:**
   - Dashboard → Auth → Configuration
   - Make sure "Confirm email" is enabled

2. **Check spam folder**

3. **Verify SMTP settings:**
   - Dashboard → Auth → check for error messages
   - Test with a simple auth signup first

4. **Check Supabase logs:**
   - Dashboard → Logs → select "auth" logs
   - Look for SMTP errors

### Common Issues:

**"Invalid login credentials"**
- Your SMTP password is wrong
- For Gmail, make sure you're using an app password, not your regular password

**"Connection timeout"**
- Check firewall settings
- Try port 465 instead of 587
- Make sure your network allows SMTP

**"Domain not verified"**
- Some SMTP providers require domain verification
- Follow your SMTP provider's verification process

---

## What I Recommend

### For Development:
Use **Option 4 (Manual Invitation)** - it works right now without any setup!

### For Production:
1. Set up **SendGrid** (100 free emails/day)
2. Configure Custom SMTP in Supabase
3. Deploy the Edge Function for custom invite emails

---

## Current Behavior

✅ Invite dialog works
✅ Database stores pending invites
✅ Auto-add users when they sign up
✅ Shows pending invites list
✅ Fun roles are preserved
❌ No automated emails sent yet (needs setup above)

The app is fully functional, just without automated emails until you configure one of the options above!
