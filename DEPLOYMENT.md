# Deployment Guide for Li Rui Systems Bot

This guide explains how to deploy the application to **Netlify** (Frontend) and **Render** (Backend) with **MongoDB**.

## Prerequisites
-   GitHub account (Push your code to a repository first).
-   MongoDB Atlas account (Free tier) for the database.
-   Accounts on Netlify and Render.

## 1. Database Setup (MongoDB Atlas)
1.  Create a cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2.  Create a database user/password.
3.  Whitelist "My IP" and `0.0.0.0/0` (for Render access).
4.  Get your **Connection String**. It looks like:
    `mongodb+srv://user:password@cluster0.mongodb.net/liruisystems?retryWrites=true&w=majority`

## 2. Backend Deployment (Render)
1.  Go to [Render Dashboard](https://dashboard.render.com/).
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository.
4.  Use these settings:
    -   **Root Directory**: `server`
    -   **Build Command**: `npm install`
    -   **Start Command**: `node index.js`
5.  Scroll down to **Environment Variables** and add:
    -   `MONGODB_URI`: (Your MongoDB Connection String)
    -   `PORT`: `10000` (or leave default, Render usually handles this)
6.  Click **Deploy Web Service**.
7.  Copy the URL Render gives you (e.g., `https://bot-backend.onrender.com`).

## 3. Frontend Deployment (Netlify)
1.  Go to [Netlify](https://www.netlify.com/).
2.  **Add new site** -> **Import from Git**.
3.  Connect your GitHub repository.
4.  Use these settings:
    -   **Build command**: `npm run build`
    -   **Publish directory**: `dist`
5.  Click **Show advanced** -> **New Variable** (Environment Variables):
    -   Key: `VITE_API_URL`
    -   Value: (Your Render Backend URL, e.g., `https://bot-backend.onrender.com`)
    -   *Important*: Do not add a trailing slash `/`.
6.  Click **Deploy site**.

## 4. Final Check
1.  Visit your Netlify URL.
2.  Open the Chat Bot.
3.  Send a message. It might take 30-60 seconds for the first request because Render free tier spins down inactive servers.
4.  If it replies, you are live! 🚀
