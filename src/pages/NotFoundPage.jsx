import { motion } from 'framer-motion';
import { ArrowLeft, FolderCode } from 'lucide-react';
import { Button, Magnetic } from '@/components/common';
import { Container } from '@/components/layout';
import { sectionPath } from '@/data/navigation';
import { blurIn, fadeIn, staggerContainer } from '@/animations';

export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative flex min-h-svh items-center overflow-hidden pt-(--nav-height)"
    >
      <title>Page not found | 404</title>
      <meta name="robots" content="noindex" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 animate-glow-pulse rounded-full bg-accent/15 blur-[120px]" />
      </div>

      <Container>
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          animate="visible"
          className="relative mx-auto max-w-xl py-24 text-center"
        >
          <motion.p
            variants={blurIn()}
            aria-hidden="true"
            className="text-gradient font-display text-[clamp(7rem,22vw,13rem)] leading-none font-bold"
          >
            404
          </motion.p>
          <motion.h1
            id="not-found-heading"
            variants={fadeIn('up')}
            className="mt-4 text-display-md font-semibold"
          >
            Lost in the void
          </motion.h1>
          <motion.p variants={fadeIn('up')} className="mt-4 text-muted sm:text-lg">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </motion.p>
          <motion.div variants={fadeIn('up')} className="mt-10 flex flex-wrap justify-center gap-4">
            <Magnetic>
              <Button to="/" size="lg" icon={ArrowLeft} iconPosition="left">
                Back to home
              </Button>
            </Magnetic>
            <Button to={sectionPath('projects')} size="lg" variant="secondary" icon={FolderCode}>
              View projects
            </Button>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
