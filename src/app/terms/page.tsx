import { LegalPage } from "@/components/legal-page";

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <p>
        Keyword Ninja drafts a company profile and buyer questions from a website
        you submit. You need the right to ask us to read that site. The drafts
        are a starting point for you to edit. They are not legal, financial, or
        marketing advice.
      </p>
      <p>
        Sign-in is through Google. You are responsible for the account you use
        and for the questions you choose to keep. We can refuse or remove a
        project that abuses the product or someone else’s site.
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
