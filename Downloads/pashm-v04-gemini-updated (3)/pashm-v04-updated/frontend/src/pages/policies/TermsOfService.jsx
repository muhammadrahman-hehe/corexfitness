import PolicyPage from '../../components/PolicyPage.jsx';
import { Section, BulletList } from '../../components/PolicyHelpers.jsx';

export default function TermsOfService() {
  return (
    <PolicyPage title="Terms of Service" lastUpdated="28 March 2026">

      <p className="text-pashm-muted">
        Welcome to Pashm. By using our website and placing an order, you agree to the following terms.
      </p>

      <Section icon="🛍️" title="Use of Our Store">
        <p>By using our website, you confirm that:</p>
        <BulletList items={[
          'You are legally capable of entering into a contract',
          'You will not use our services for illegal purposes',
          'You will provide accurate information',
        ]} />
      </Section>

      <Section icon="📦" title="Products & Accuracy">
        <BulletList items={[
          'We try to display products as accurately as possible',
          'Slight variations in color may occur due to screen differences',
          'We reserve the right to modify or discontinue products anytime',
        ]} />
      </Section>

      <Section icon="💸" title="Pricing & Payments">
        <BulletList items={[
          'All prices are in PKR (Rs.)',
          'Prices may change without notice',
          'Orders are processed after payment confirmation (except COD)',
        ]} />
      </Section>

      <Section icon="🚚" title="Shipping & Delivery">
        <BulletList items={[
          'Delivery time is estimated and may vary',
          'Delays caused by courier companies are not our responsibility',
          'Customers must provide correct address and contact details',
        ]} />
      </Section>

      <Section icon="💵" title="Cash on Delivery (COD) Policy">
        <BulletList items={[
          'COD orders may require confirmation via call or message',
          'We reserve the right to cancel unverified orders',
          'Customers must ensure availability to receive the order',
          'Refusing delivery without valid reason may result in blacklisting from future orders',
        ]} />
      </Section>

      <Section icon="❌" title="Fake / Fraud Orders">
        <BulletList items={[
          'We reserve the right to cancel any order that appears fake, suspicious, or fraudulent',
          'Repeated fake orders may result in permanent restriction from our store',
        ]} />
      </Section>

      <Section icon="🔁" title="Order Cancellation">
        <BulletList items={[
          'Orders can be cancelled within 12 hours of placing the order',
          'Once the order is shipped, cancellation is not allowed',
          'We reserve the right to cancel orders due to product unavailability, pricing errors, or suspicious activity',
        ]} />
      </Section>

      <Section icon="🔁" title="Returns & Refunds">
        <BulletList items={[
          'Returns are handled according to our Return & Refund Policy',
          'We reserve the right to refuse returns that do not meet our conditions',
        ]} />
      </Section>

      <Section icon="👤" title="Account Responsibility">
        <BulletList items={[
          'You are responsible for maintaining your account details',
          'Any activity under your account is your responsibility',
        ]} />
      </Section>

      <Section icon="⚠️" title="Prohibited Activities">
        <p>You may not:</p>
        <BulletList items={[
          'Use the site for fraud',
          'Attempt to hack or disrupt services',
          'Copy or misuse our content',
        ]} />
      </Section>

      <Section icon="🧾" title="Intellectual Property">
        <p>All content (logo, text, images, design) belongs to Pashm and cannot be used without permission.</p>
      </Section>

      <Section icon="⚖️" title="Limitation of Liability">
        <BulletList items={[
          'We are not liable for indirect or unexpected damages',
          'Our maximum liability is limited to the amount paid for the order',
        ]} />
      </Section>

      <Section icon="🔐" title="Privacy">
        <p>Your data is handled according to our <a href="/policies/privacy" className="underline underline-offset-2 text-pashm hover:opacity-70 transition-opacity">Privacy Policy</a>.</p>
      </Section>

      <Section icon="🔄" title="Changes to Terms">
        <p>We may update these terms anytime. Updates will be posted on this page.</p>
      </Section>

      <Section icon="📩" title="Contact">
        <p>
          <strong className="text-pashm">Email:</strong>{' '}
          <a href="mailto:pashmshop@gmail.com" className="underline underline-offset-2 text-pashm hover:opacity-70 transition-opacity">
            pashmshop@gmail.com
          </a>
        </p>
      </Section>

    </PolicyPage>
  );
}
