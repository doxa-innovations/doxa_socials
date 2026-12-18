import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CaretDown, Play } from "@phosphor-icons/react/dist/ssr";
import Brand from "@/components/brand";
import SocialPass from "@/components/social-pass";
import PlatformIcon from "@/components/platform-icon";
import PlatformPicker from "@/components/platform-picker";
import { getPlatformById } from "@/lib/platforms";
import ProfileDemo from "@/components/profile-demo";
import { PrintedCode, Examples, Contact, Clicks } from "@/components/landing-examples";
import "./landing.css";

const faq = [
  [
    "Can I change my links after printing the QR code?",
    "Yes. The code always opens the same page. When you change a handle, add a link or update your photo, the next visitor sees the saved version.",
  ],
  [
    "Do visitors need an account?",
    "No. Anyone with your link or QR code can open your page in a browser. Some destinations may ask visitors to sign in.",
  ],
  [
    "Can I add something other than a social account?",
    "Yes. Add a phone number, email address, website or a custom link to a booking form, menu or portfolio.",
  ],
  [
    "How are clicks counted?",
    "Your dashboard shows unique clicks for each link. Repeat visits from the same IP address count once per platform. Your own clicks are excluded while you’re signed in.",
  ],
  [
    "Does it cost anything?",
    "You can create a page, download your QR code and view your link counts for free.",
  ],
];

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const url = session ? "/dashboard" : "/sign-up";
  const action = session ? "Open dashboard" : "Create your page";
  return (
    <div className="site">
      <header className="site-width site-head">
        <Brand />
        <nav aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#examples">Examples</a>
          <a href="#clicks">Clicks</a>
          <a href="#platforms">Platforms</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div>
          {!session && (
            <Link href="/sign-in" className="action">
              Sign in
            </Link>
          )}
          <Link href={url} className="btn">
            {action} <ArrowUpRight weight="bold" />
          </Link>
        </div>
      </header>
      <main id="content">
        <section className="site-width pitch">
          <div className="pitch-copy">
            <h1>
              All your links.
              <br />
              <span>One scan.</span>
            </h1>
            <p>
              Share your socials, website and contact details with one link or QR code. Update them anytime.
            </p>
            <div>
              <Link href={url} className="btn large">
                {action}
                <ArrowRight weight="bold" />
              </Link>
              <a href="#how" className="watch-demo">
                <Play weight="fill" size={15} /> Try the demo
              </a>
            </div>
          </div>
          <SocialPass />
        </section>
        <section id="platforms" aria-label="Supported platforms" className="site-width platforms">
          <div>
            {["ig", "tt", "yt", "tw", "li", "tg", "sp", "wa", "gh", "fb", "pi", "th"].map((id) => (
              <span
                key={id}
                role="img"
                aria-label={getPlatformById(id)?.name}
                title={getPlatformById(id)?.name}
              >
                <PlatformIcon id={id} size={28} />
              </span>
            ))}
          </div>
          <PlatformPicker />
        </section>
        <ProfileDemo />
        <PrintedCode />
        <Examples />
        <Contact />
        <Clicks />
        <section id="faq" className="site-width faq">
          <h2>Questions</h2>
          <div>
            {faq.map(([question, answer]) => (
              <details name="questions" key={question}>
                <summary>
                  {question}
                  <CaretDown aria-hidden size={19} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="site-width finish">
          <h2>Ready to share?</h2>
          <Link href={url} className="btn large">
            {action}
            <ArrowRight weight="bold" />
          </Link>
        </section>
      </main>
      <footer className="site-width site-head">
        <Brand />
        <a className="action" href="https://doxaplc.com">
          Made by Doxa Innovations <ArrowUpRight />
        </a>
      </footer>
    </div>
  );
}
