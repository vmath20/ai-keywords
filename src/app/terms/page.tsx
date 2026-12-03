import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 2, 2026">
      <p>
        These Terms of Service govern your use of the Reddit Ninja website, referred to as the “Service.” Koyal Labs, LLC (“Koyal Labs,” “we,” “us,” or “our”) provides the Service. By using it, you agree to these terms. If you disagree with these terms, please stop using the Service.
      </p>

      <h2>1. Permission to use Reddit Ninja</h2>
      <p>
        We grant you a limited, nonexclusive, nontransferable right to use Reddit Ninja for lawful purposes, subject to these terms. Koyal Labs and its licensors retain their respective rights in the website, branding, and materials they provide.
      </p>
      <p>
        A lookup, a keyword check, a map, and the free tools return public Reddit posts, comments, and community information that a search found. That result is a sample. It is not every mention on Reddit, and it is not a promise that a community will welcome a post.
      </p>

      <h2>2. Your account</h2>
      <p>
        Some features, including saved lookups, drafts, keywords, and settings, require an account. Sign-in is through Google. Keep your sign-in credentials secure and contact us if you suspect unauthorized use. Google’s terms also apply to that sign-in service. The tools, glossary, and blog can be used without an account.
      </p>
      <p>
        You can stop using the Service at any time. To delete your account and the lookups, drafts, keywords, and settings stored with it, email <a href="mailto:vaibhavrichmishra@gmail.com">vaibhavrichmishra@gmail.com</a> from the address on the account. Our <Link href="/privacy">Privacy Policy</Link> describes how we handle your information.
      </p>

      <h2>3. Sites you submit and acceptable use</h2>
      <p>
        You need the right to ask us to read a site you paste. When you ask for a reply draft, you give us permission to send that public thread, your product description, your reply rules, and the public rules and recent posts of that subreddit to a model, and to store the draft on your account. A draft is for you to copy and edit. You retain any rights you hold in what you later post.
      </p>
      <p>
        You agree to use the Service lawfully and to respect other people’s rights. You may not access someone else’s account without permission, disrupt the Service, attempt to bypass its security, or use it to distribute unlawful or infringing material. Reddit Ninja does not submit posts, comments, or messages to Reddit for you. You are responsible for anything you later post.
      </p>

      <h2>4. Availability and third-party services</h2>
      <p>
        Features may change as Reddit Ninja and the services it relies on evolve. Public Reddit, Google sign-in, and the other services named in the Privacy Policy are subject to their own terms and policies. A result can fail when one of those services does not return the page or the thread.
      </p>
      <p>
        We may restrict access when reasonably necessary to address misuse, protect the Service or its users, or comply with applicable law.
      </p>

      <h2>5. Warranties and liability</h2>
      <p>
        To the extent permitted by applicable law, the Service is provided as available. We do not promise that it will operate without interruption or error, or that a lookup, chart, or draft will be complete. To the extent permitted by applicable law, Koyal Labs is not responsible for indirect or consequential losses arising from your use of the Service.
      </p>
      <p>
        These terms preserve any warranties, remedies, and consumer rights that applicable law does not allow us to exclude or limit.
      </p>

      <h2>6. Changes and contact</h2>
      <p>
        We will post revised terms on this page and update the date above. We will provide any additional notice required by applicable law. For questions about these terms, contact Koyal Labs, LLC at <a href="mailto:vaibhavrichmishra@gmail.com">vaibhavrichmishra@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
