<a id="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]



<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/Dawid-Coetzee/carrier-pigeon">
    <img src="public/logo.svg" alt="Carrier Pigeon logo" width="80" height="80">
  </a>

  <h3 align="center">Carrier Pigeon</h3>

  <p align="center">
    The best way to communicate.
    <br />
    <br />
    <a href="https://carrier-pigeon-two.vercel.app">View Demo</a>
    &middot;
    <a href="#getting-started">Get Started</a>
    &middot;
    <a href="https://github.com/Dawid-Coetzee/carrier-pigeon/issues/new">Report Bug</a>
    &middot;
    <a href="https://github.com/Dawid-Coetzee/carrier-pigeon/issues/new">Request Feature</a>
  </p>
</div>



<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>



<!-- ABOUT THE PROJECT -->
## About The Project

Carrier Pigeon is a full-stack community platform for creating topic-based spaces, publishing rich posts, and discussing content with members of a community. It combines a modern Next.js interface with server-side authentication, PostgreSQL data modeling, and Supabase media storage.


<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Features

- Google authentication with NextAuth and persistent user sessions
- Community creation, discovery, membership, and personalized feeds
- Rich post creation with Editor.js
- Image and video attachments stored in Supabase Storage
- Post and comment voting
- Nested comment discussions
- Full-text search across carriers and posts
- Responsive layouts and reusable UI components
- Unit testing and Storybook component documentation

<p align="right">(<a href="#readme-top">back to top</a>)</p>


### Built With

| Area | Technology |
| --- | --- |
| Framework | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, Radix UI, shadcn/ui |
| Authentication | NextAuth.js, Google OAuth, Prisma adapter |
| Database | PostgreSQL, Prisma ORM |
| File Storage | Supabase Storage |
| Rich Content | Editor.js |
| State and Data | TanStack React Query, Axios |
| Validation | Zod |
| Testing | Vitest |
| Component Development | Storybook |
| Tooling | ESLint, Prettier |

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database
- A Supabase project
- A Google OAuth application

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

Create `.env.local` in the project root:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"

SUPABASE_URL="https://<project-ref>.supabase.co"
SUPABASE_SECRET_KEY="..."
```

`DATABASE_URL` is used by the application. `DIRECT_URL` is used by Prisma configuration for migrations. Supabase requires public storage buckets named `carrier-images` and `post-attachments` for the current upload implementation.

### 3. Initialize the database

```bash
npx prisma generate
npx prisma migrate deploy
```

For local schema development:

```bash
npx prisma migrate dev
```

### 4. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Scripts

```bash
npm run dev             # Start the development server
npm run build           # Create a production build
npm run start           # Run the production build
npm run lint            # Run ESLint
npm run test            # Run Vitest unit tests
npm run storybook       # Start Storybook on port 6006
npm run build-storybook # Build the static Storybook
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Key Engineering Decisions

- Composite keys in Prisma protect vote records from duplicate user/post and user/comment votes.
- Server-side authorization checks prevent unauthorized posting, commenting, and voting.
- Uploaded files are validated before storage and cleaned up if database creation fails.
- Suspense boundaries provide loading states for server-rendered feeds and content.
- Shared Zod schemas keep request validation consistent across the UI and API.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Testing

Run the unit test suite with:

```bash
npm run test
```

The project also includes Storybook stories for isolated UI development and accessibility testing.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Deployment

Before deploying:

1. Provision a PostgreSQL database and apply Prisma migrations.
2. Configure Google OAuth with production callback URLs.
3. Create and configure the required Supabase storage buckets.
4. Add all environment variables to the hosting platform.
5. Build and start the Next.js application.

```bash
npm run build
npm run start
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Usage

1. Open [http://localhost:3000](http://localhost:3000). The home page shows the general feed; signing in gives you a personalized feed.
2. Select **Sign In** to authenticate with Google.
3. Search for communities and posts, or create a community. Joined communities appear in the sidebar.
4. Open a community to browse its posts, or create a post in a community you’ve joined. Posts support rich text and image or video attachments.
5. Vote on posts, comment, and reply in discussions.

Google OAuth and the configured database and Supabase storage must be available for these features.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion or find a bug, [open an issue](https://github.com/Dawid-Coetzee/carrier-pigeon/issues/new). Pull requests are welcome.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Top contributors:

<a href="https://github.com/Dawid-Coetzee/carrier-pigeon/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Dawid-Coetzee/carrier-pigeon" alt="Carrier Pigeon contributors" />
</a>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## License

No license file is currently included in this repository.

## Contact

Dawid Benjamin Coetzee · [Email](mailto:dawidbenjamincoetzee@duck.com) · [LinkedIn](https://www.linkedin.com/in/dawid-coetzee-00a034347/) · [GitHub](https://github.com/Dawid-Coetzee)

Project: [Carrier Pigeon](https://github.com/Dawid-Coetzee/carrier-pigeon)

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[contributors-shield]: https://img.shields.io/github/contributors/Dawid-Coetzee/carrier-pigeon.svg?style=for-the-badge
[contributors-url]: https://github.com/Dawid-Coetzee/carrier-pigeon/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/Dawid-Coetzee/carrier-pigeon.svg?style=for-the-badge
[forks-url]: https://github.com/Dawid-Coetzee/carrier-pigeon/network/members
[stars-shield]: https://img.shields.io/github/stars/Dawid-Coetzee/carrier-pigeon.svg?style=for-the-badge
[stars-url]: https://github.com/Dawid-Coetzee/carrier-pigeon/stargazers
[issues-shield]: https://img.shields.io/github/issues/Dawid-Coetzee/carrier-pigeon.svg?style=for-the-badge
[issues-url]: https://github.com/Dawid-Coetzee/carrier-pigeon/issues
