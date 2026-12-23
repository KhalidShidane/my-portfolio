import { motion } from 'framer-motion';
import { Clock, Mail, MapPin } from 'lucide-react';
import { Card, Reveal, SectionHeading, SocialLinks } from '@/components/common';
import { Section } from '@/components/layout';
import { contact, profile } from '@/data/portfolioData';
import { fadeIn, staggerContainer, VIEWPORT } from '@/animations';
import { hasValue } from '@/utils';
import ContactForm from './ContactForm';

const DETAILS = [
  { icon: Mail, label: 'Email', value: profile.email, href: (v) => `mailto:${v}` },
  { icon: MapPin, label: 'Location', value: profile.location },
  { icon: Clock, label: 'Availability', value: profile.availability },
];

export default function Contact() {
  return (
    <Section id="contact" labelledBy="contact-heading">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            id="contact-heading"
            index="06"
            eyebrow="Contact"
            title={contact.heading}
            description={contact.description}
          />

          <motion.ul
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="space-y-4"
          >
            {DETAILS.map(({ icon: DetailIcon, label, value, href }) => (
              <motion.li key={label} variants={fadeIn('up', 0, 16)}>
                <Card padding="sm" className="flex items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-accent bg-accent/10 text-accent-bright">
                    <DetailIcon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-wider text-subtle uppercase">
                      {label}
                    </p>
                    {href && hasValue(value) ? (
                      <a
                        href={href(value)}
                        className="mt-1 block truncate text-heading hover:text-cyan"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-1 truncate text-heading">{value}</p>
                    )}
                  </div>
                </Card>
              </motion.li>
            ))}
          </motion.ul>

          <Reveal className="mt-8">
            <p className="mb-4 text-sm text-muted">Find me online</p>
            <SocialLinks />
          </Reveal>
        </div>

        <Reveal direction="left">
          <Card className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-accent/15 blur-[80px]"
            />
            <div className="relative">
              <ContactForm />
            </div>
          </Card>
        </Reveal>
      </div>
    </Section>
  );
}
