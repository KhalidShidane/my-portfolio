import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Badge, Button, Magnetic, SocialLinks, TextReveal } from '@/components/common';
import { Container } from '@/components/layout';
import { sectionPath } from '@/data/navigation';
import { profile } from '@/data/portfolioData';
import { useIntroComplete } from '@/hooks';
import { blurIn, fadeIn, staggerContainer, useFloatingElements, useParallax } from '@/animations';
import HeroBackground from './HeroBackground';
import HeroVisual from './HeroVisual';
import ScrollIndicator from './ScrollIndicator';

export default function Hero() {
  const scope = useRef(null);
  const play = useIntroComplete();
  useParallax(scope);
  useFloatingElements(scope);

  return (
    <section
      id="home"
      ref={scope}
      aria-labelledby="hero-heading"
      className="relative flex min-h-svh items-center overflow-hidden pt-(--nav-height)"
    >
      <HeroBackground />

      <Container className="relative grid items-center gap-16 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12 lg:py-24">
        <motion.div
          data-parallax="-0.12"
          variants={staggerContainer(0.12, 0.1)}
          initial="hidden"
          animate={play ? 'visible' : 'hidden'}
          className="text-center lg:text-left"
        >
          <motion.div variants={fadeIn('up', 0, 16)}>
            <Badge tone="cyan">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan" />
              {profile.role}
            </Badge>
          </motion.div>

          <h1 id="hero-heading" className="mt-7">
            <motion.span
              variants={fadeIn('up', 0, 16)}
              className="mb-3 block font-sans text-lg font-normal tracking-normal text-muted sm:text-xl"
            >
              Hello, I&apos;m
            </motion.span>
            <TextReveal
              text={profile.name}
              play={play}
              delay={0.25}
              className="text-display-xl font-bold"
            />
            <motion.span
              variants={blurIn(0.45)}
              className="mt-2 block text-gradient text-display-lg font-semibold"
            >
              {profile.role}
            </motion.span>
          </h1>

          <motion.p
            variants={fadeIn('up')}
            className="mx-auto mt-7 max-w-xl text-base text-muted sm:text-lg lg:mx-0"
          >
            {profile.intro}
          </motion.p>

          <motion.div
            variants={fadeIn('up')}
            className="mt-10 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            <Magnetic>
              <Button to={sectionPath('projects')} size="lg" icon={ArrowRight}>
                View My Work
              </Button>
            </Magnetic>
            <Magnetic>
              <Button to={sectionPath('contact')} size="lg" variant="secondary" icon={Mail}>
                Contact Me
              </Button>
            </Magnetic>
          </motion.div>

          <motion.div
            variants={fadeIn('up')}
            className="mt-10 flex justify-center lg:justify-start"
          >
            <SocialLinks />
          </motion.div>
        </motion.div>

        <HeroVisual play={play} />
      </Container>

      <ScrollIndicator play={play} />
    </section>
  );
}
