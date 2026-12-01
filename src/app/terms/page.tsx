import { LegalPage } from "@/components/legal-page";

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <p>
        Reddit Ninja reads a website you submit and lists public Reddit
        communities, posts, and comments where that product may fit. You need
        the right to ask us to read that site. The list is a starting point. A
        reply draft is written for you to paste yourself. It is not marketing
        advice, and Reddit Ninja does not post anything for you.
      </p>
      <p>
        Sign-in is through Google. You are responsible for the account you use
        and for anything you later post on Reddit. We can refuse a lookup that
        abuses the product or someone else’s site.
      </p>
      <p>
        Questions about these terms go to{" "}
        <a href="mailto:vaibhavrichmishra@gmail.com">
          vaibhavrichmishra@gmail.com
        </a>
        .
      </p>
    </LegalPage>
  );
}
