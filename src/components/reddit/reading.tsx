import Link from "next/link";

const posts = [
  {
    slug: "sound-like-a-person",
    title: "Sound like a person who was already in the thread",
    lede: "Answer the question first. The product can show up once, in the middle.",
    paragraphs: [
      "A useful reply starts with the exact thing the person asked. Use a detail from their post. If you could swap in any product and the reply would still make sense, it is not ready.",
      "Mention the product once, in the middle of a sentence, and only when something it does is the direct answer. Leave it out when it is not. A greeting, a sign-off, a link, and a list of features all read as an ad.",
      "If the subreddit does not want that reply, do not write a cleverer version of it. Say you would stay quiet and move on.",
    ],
  },
  {
    slug: "read-the-subreddit",
    title: "Read the subreddit before you write",
    lede: "The rules and the recent posts decide the shape of a reply.",
    paragraphs: [
      "Every draft should start by reading that community’s rules. Some subs forbid promotion, links, or surveys. A reply that steps around a rule is still a rule break.",
      "Then look at how people actually write there. A short, plain comment in one sub is a long story in another. Match that length and tone. The draft is for that thread, not for a launch post you can paste everywhere.",
      "The name of a relevant subreddit is a place to read, not a promise that a post belongs there.",
    ],
  },
  {
    slug: "listen-with-keywords",
    title: "Use keywords to listen",
    lede: "Track a brand, a competitor, or a phrase, then reply only where it fits.",
    paragraphs: [
      "A keyword check brings back the latest public posts that mention what you are watching. It is a way to see the conversation, not a pile of places to drop the same message.",
      "Open the thread. If someone is already asking for the thing your product does, that is the place to be useful. If they are not, leave it.",
      "Eight keywords is enough. More than that turns the page into a feed you will not read.",
    ],
  },
] as const;

const terms = [
  { name: "Thread", body: "A public Reddit post or comment where someone is already talking." },
  { name: "Subreddit", body: "The community a thread lives in. Its rules decide whether a reply is welcome." },
  { name: "Draft", body: "A reply written for you to paste. Reddit Ninja does not post it." },
  { name: "Product context", body: "The description and features used when a draft is written. You can edit both in Settings." },
  { name: "Reply rules", body: "Your own notes for tone and wording. Every draft is asked to follow them." },
  { name: "Keyword", body: "A brand, a competitor, or a phrase. Keywords shows the latest posts that mention it." },
  { name: "Spent", body: "The charges from the lookups, drafts, keyword checks, and subreddit searches run on this account." },
];

export function BlogList() {
  return (
    <section className="reddit-panel">
      <h1>Blogs</h1>
      <ul className="reddit-runs">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/reddit/blogs/${post.slug}`}>
              <strong>{post.title}</strong>
              <span>{post.lede}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BlogPost({ slug }: { slug: string }) {
  const post = posts.find((item) => item.slug === slug);
  if (!post) {
    return (
      <section className="reddit-panel">
        <h1>Blogs</h1>
        <p className="reddit-empty">That post is not here.</p>
      </section>
    );
  }
  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">
        <Link href="/reddit/blogs">Blogs</Link>
      </p>
      <h1>{post.title}</h1>
      <div className="reddit-prose">
        {post.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

export function Glossary() {
  return (
    <section className="reddit-panel">
      <h1>Glossary</h1>
      <dl className="reddit-settings">
        {terms.map((term) => (
          <div key={term.name}>
            <dt>{term.name}</dt>
            <dd>{term.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
