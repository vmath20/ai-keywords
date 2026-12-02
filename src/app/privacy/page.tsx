import { LegalPage } from "@/components/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <p>
        Reddit Ninja uses Google sign-in so you can look up a website. Google
        gives us your name, email address, and profile picture. We store those
        with the website you submit.
      </p>
      <p>
        To find those threads, we read public pages on the website you enter,
        request brand information for that domain, and search public Reddit
        posts and comments. When you ask for a reply draft, we send that post
        or comment, the product description you can edit in settings, your
        reply rules, and the public rules and recent posts of that subreddit
        to the model, then store the draft with the lookup. We do not ask Google for your contacts, files, or mailbox, and
        we do not post to Reddit for you.
      </p>
      <p>
        We use this information to run your account and the product. We do not
        sell it. Email{" "}
        <a href="mailto:vaibhavrichmishra@gmail.com">
          vaibhavrichmishra@gmail.com
        </a>{" "}
        to ask for your account to be deleted.
      </p>
    </LegalPage>
  );
}
