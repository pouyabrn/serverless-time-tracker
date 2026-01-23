# Time Tracker

a cute little time tracking app that doesn't take itself too seriously

built this because every time tracking app out there feels like filling out tax forms. this one has clouds and hearts and stuff. still tracks your time though, don't worry.

## what it does

you pick a task, tap the circle, and it starts counting. hold it to stop. swipe around to switch tasks. that's basically it.

oh and it saves everything to supabase so your data actually persists. revolutionary, i know.

## the stack

- react native + expo (because native is pain 😢)
- supabase for auth and database
- some custom animations that took way too long to get right

## running this thing

1. clone it
2. `npm install`
3. copy `.env.example` to `.env` and put your supabase credentials in there
4. `npx expo start`
5. scan the qr code with expo go

## setting up supabase

you need these tables:

**Tasks**
- taskId (int, primary key)
- authId (uuid, references auth.users)
- taskName (text)
- taskColour (text)
- taskIcon (text)

**Audit**
- auditId (int, primary key)
- authId (uuid, references auth.users)
- taskId (int, references Tasks)
- created_at (timestamp)
- finished_at (timestamp, nullable)

**Details**
- detId (int, primary key)
- auditId (int, references Audit)
- detText (text)

make sure row level security is enabled and set up policies so users can only see their own stuff. or don't, i'm not your mom.

## features nobody asked for but i built anyway

- radial task selector (hold the circle, drag to select)
- floating hearts and sparkles in the background
- cloud transition between screens
- stacked timer display with hours/minutes/seconds
- pastel color scheme that's easy on the eyes at 2am

## known issues

sometimes expo tunnel takes forever to connect. that's not my fault 😢

## license

do whatever you want with it. credit is nice but not required.

---

made with varying levels of sleep deprivation
