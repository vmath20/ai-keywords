import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 2, 2026">
      <p>
        Koyal Labs, LLC (“Koyal Labs,” “we,” “us,” or “our”) operates the Reddit Ninja website. This Privacy Policy explains what information we handle when you use it, why we handle it, and the choices available to you.
      </p>

      <h2>1. Information we collect</h2>
      <p>
        Account information. When you sign in, we process your email address, account identifier, display name, and profile picture where Google provides them. Sign-in is Google, handled through Convex. We do not ask Google for your contacts, files, or mailbox.
      </p>
      <p>
        Sites and lookups. When you paste a domain, we store that domain with your account, read public pages on that site, and request brand information for the domain. We search public Reddit posts and comments and store the subreddits, posts, comments, and any reply draft you ask us to write.
      </p>
      <p>
        Settings you save. You can save a product description and reply rules. We store those with your account and use them when writing a draft.
      </p>
      <p>
        Keywords, map, and history. A keyword you save, a map search you run, and past lookups stay on your account so you can open them again.
      </p>
      <p>
        Free tools. The tools, glossary, and blog can be opened without an account. A tool request is sent to the services that return public Reddit information for that result. It is not added to an account unless you are signed in and using the signed-in app.
      </p>
      <p>
        Support correspondence. When you email us, we receive your email address, your message, and any attachments or details you choose to send.
      </p>
      <p>
        Website requests. This website contains no analytics scripts. The hosting provider may process information such as your IP address and requested page to deliver and secure the website.
      </p>

      <h2>2. How a draft is written</h2>
      <p>
        When you ask for a reply draft, we send that public post or comment, the product description and reply rules on your account, and the public rules and recent posts of that subreddit to a model. We store the draft with the lookup. We do not submit posts, comments, or messages to Reddit for you.
      </p>

      <h2>3. How we use information</h2>
      <p>
        We use information to authenticate you, maintain your account, run lookups and tools, write and store drafts, and respond to support requests. We may also use information as needed to protect the service, investigate misuse, or comply with applicable law. We do not sell it.
      </p>

      <h2>4. Service providers and disclosures</h2>
      <p>
        We use Google for sign-in. Convex stores your account and the lookups, drafts, keywords, and settings on it. OpenRouter provides the model that writes a draft. We use services that read a public website, return brand information for a domain, and return public Reddit posts, comments, and community information. Our website host processes requests to serve and protect the site. These providers describe their own practices in their privacy notices.
      </p>
      <p>
        We may disclose information when required by law or when reasonably necessary to respond to a valid legal request, protect the safety of users, or defend our legal rights. External sites linked from Reddit Ninja, including Reddit and Google, are governed by their own privacy policies.
      </p>
      <ul>
        <li><a href="https://policies.google.com/privacy">Google Privacy Policy</a></li>
        <li><a href="https://www.convex.dev/legal/privacy">Convex Privacy Policy</a></li>
        <li><a href="https://openrouter.ai/privacy">OpenRouter Privacy Policy</a></li>
      </ul>

      <h2>5. Retention and account deletion</h2>
      <p>
        We keep account information and saved lookups while your account is active so you can sign in and open them again. We retain support correspondence as needed to handle your request and may retain information where applicable law requires it.
      </p>
      <p>
        To delete your account, email <a href="mailto:vaibhavrichmishra@gmail.com">vaibhavrichmishra@gmail.com</a> from the address on the account and ask for it to be deleted. That removes the Reddit Ninja account and the lookups, drafts, keywords, and settings stored with it.
      </p>

      <h2>6. Your privacy choices and rights</h2>
      <p>
        You can update the product description and reply rules in Settings. Depending on where you live, you may also have rights to access, correct, delete, or receive a copy of personal information, or to object to or restrict certain uses of it. Contact us to exercise applicable rights. We may ask you to verify your identity before processing a request.
      </p>

      <h2>7. Changes and contact</h2>
      <p>
        We will post updates to this policy here and revise the date above. For questions about this policy or to make a privacy request, contact Koyal Labs, LLC at <a href="mailto:vaibhavrichmishra@gmail.com">vaibhavrichmishra@gmail.com</a>.
      </p>
      <p>
        See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    </LegalPage>
  );
}
