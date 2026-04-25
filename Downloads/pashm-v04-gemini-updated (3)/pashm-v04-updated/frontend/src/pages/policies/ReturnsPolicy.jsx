import PolicyPage from '../../components/PolicyPage.jsx';
import { Section, BulletList } from '../../components/PolicyHelpers.jsx';

export default function ReturnsPolicy() {
  return (
    <PolicyPage title="Return & Refund Policy" lastUpdated="30 March 2026">

      <p className="text-pashm-muted">
        At Pashm, we are committed to delivering high-quality products. If something isn't right, we're here to help.
      </p>

      <Section icon="🔁" title="Returns">
        <p>We accept return requests within <strong className="text-pashm">7 days of delivery</strong>.</p>
        <p>To be eligible for a return:</p>
        <BulletList items={[
          'The item must be unused and in original condition',
          'The item must be in its original packaging',
          'Proof of purchase (order number) is required',
        ]} />
      </Section>

      <Section icon="✅" title="Eligible Reasons for Return">
        <p>You may request a return or exchange if:</p>
        <BulletList items={[
          'The product is different from the description',
          'There is a significant color difference',
          'You received the wrong size',
          'The item is damaged or defective upon arrival',
        ]} />
      </Section>

      <Section icon="❌" title="Non-Returnable Cases">
        <p>We do not accept returns if:</p>
        <BulletList items={[
          'The item has been used or worn',
          'The request is made after 7 days of delivery',
          'Minor differences in color occur due to lighting or screen display',
          'The product was purchased on sale or at a discount',
        ]} />
      </Section>

      <Section icon="💸" title="Refunds">
        <BulletList items={[
          'Once your return is received and inspected, we will notify you',
          'If approved, your refund will be processed within 5–7 business days',
          'The refund will be issued to your original payment method',
        ]} />
      </Section>

      <Section icon="🔄" title="Exchanges">
        <p>We offer exchanges in case of:</p>
        <BulletList items={[
          'Wrong size received',
          'Damaged or defective item',
          'Incorrect product delivered',
        ]} />
      </Section>

      <Section icon="🚚" title="Shipping Policy for Returns">
        <BulletList items={[
          'Customers are responsible for return shipping costs',
          'If the issue is from our side (wrong or damaged item), we will cover the cost',
        ]} />
      </Section>

      <Section icon="📩" title="How to Request a Return">
        <p>To request a return or exchange:</p>
        <BulletList items={[
          'Contact us within 7 days of receiving your order',
          'Provide your order number',
          'Share clear photos/videos of the issue',
        ]} />
      </Section>

      <div className="bg-amber-50 border border-amber-100 px-5 py-4 rounded">
        <p className="font-sans text-sm text-amber-800">
          <strong>⚠️ Important Note:</strong> We aim to ensure every customer is satisfied. However, returns are only accepted for valid reasons mentioned above. We do not offer refunds based on personal preference alone.
        </p>
      </div>

    </PolicyPage>
  );
}
