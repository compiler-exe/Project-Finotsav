# Finotsav 4.0

**Finotsav is a student-run finance fest at the National Institute of Technology (NIT) Rourkela, an engineering institute in Odisha, India.** Students compete in finance events for a share of a prize pool of more than ₹1.5 lakh (₹150,000).

This repository holds the code for the fest's website.

### [Visit the website →](https://finotsav-nitr.vercel.app)

## The fest at a glance

| | |
| --- | --- |
| **When** | 30–31 January 2027 |
| **Where** | NIT Rourkela, Odisha, India |
| **Prizes** | ₹1.5 lakh+ in total, across all events |
| **Organised by** | The Finance Club of NIT Rourkela |

The previous edition, Finotsav 3.0, brought together 700+ participants in 200+ teams from 40+ colleges.

## Events

| Event | Team size | How to enter |
| --- | --- | --- |
| **Game Over? The Growth Paradox** | 2–4 people | Online, by 28 December 2026 |
| **Equity Research Competition** | Alone, or 3–4 people | Online, by 28 December 2026 |
| **The Insider** | 2–4 people | In person at the fest, 30–31 January 2027 |

Online registration is on [Unstop](https://unstop.com), a platform for student competitions. The [timeline](https://finotsav-nitr.vercel.app/timeline) shows every date, from sign-up to the fest weekend.

## Who runs it

The Finance Club is a student club at NIT Rourkela. It runs talks, workshops and competitions about investing, personal finance and careers in finance. [Read more about the club](https://finotsav-nitr.vercel.app/about).

## Get in touch

- **Taking part:** contacts are on the [events page](https://finotsav-nitr.vercel.app/events).
- **Sponsoring the fest:** tiers and a contact are on the [sponsors page](https://finotsav-nitr.vercel.app/sponsors).
- **A problem with the website:** [open an issue](https://github.com/compiler-exe/Project-Finotsav/issues).

## For developers

The site is built with [Next.js](https://nextjs.org) 16, React 19, TypeScript and Tailwind CSS 4, and hosted on [Vercel](https://vercel.com).

To run it yourself, install [Node.js](https://nodejs.org) 20.9 or newer, then:

```bash
git clone https://github.com/compiler-exe/Project-Finotsav.git
cd Project-Finotsav
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The tests in `tests/` use the site in a real browser (Chromium). With a finished build running (`npm run build`, then `npx next start -p 3100`), run `npm test` in a second terminal. Set `CHROMIUM` if the browser is not at `/usr/bin/chromium`. GitHub runs the same tests after every push (`.github/workflows/test.yml`).

| Folder | What is inside |
| --- | --- |
| `app/` | The pages, layout and global styles |
| `components/` | The parts that make up each page |
| `content/` | Most of the text and the photo lists |
| `public/` | Images |

## Using this work

The Finotsav name, artwork, text and photos belong to the Finance Club or to the people who let the club use them. Please ask before reusing anything. The [terms of service](https://finotsav-nitr.vercel.app/terms) have the details.
