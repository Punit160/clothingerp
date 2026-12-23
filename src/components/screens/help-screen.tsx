"use client";

import Image from "next/image";
import { Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { FormSection } from "@/components/erp/form-section";
import { GuardedLink } from "@/components/erp/guarded-link";
import { PageHeader } from "@/components/erp/page-header";
import { Button } from "@/components/ui/button";
import { SERVICES, SYNENTRIX } from "@/lib/support";

function ContactCard({ href, icon: Icon, label, value }: { href?: string; icon: typeof Phone; label: string; value: string }) {
  const body = (
    <>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon /></span>
      <strong className="mt-3 block text-erp font-semibold text-foreground">{label}</strong>
      <span className="mt-1 block text-erp text-muted-foreground">{value}</span>
    </>
  );
  const className = "rounded-lg border border-border bg-card p-5 shadow-soft transition-shadow duration-150 hover:shadow-lift";
  if (!href) return <div className={className}>{body}</div>;
  return <a className={className} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>{body}</a>;
}

export function HelpScreen() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6">
      <PageHeader
        inset
        title="Help & support"
        description="Product support from Synentrix Technologies — the team behind this software"
        actions={<Button asChild variant="secondary"><GuardedLink href="/help/manual">Open user manual</GuardedLink></Button>}
      />
      <div className="page-scroll min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain">
        <section className="grid gap-6 rounded-lg border border-border bg-card p-6 shadow-soft lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
          <a className="flex items-center justify-center rounded-lg border border-border bg-background p-5" href={SYNENTRIX.website} target="_blank" rel="noopener noreferrer">
            <Image src={SYNENTRIX.logo} alt={`${SYNENTRIX.name} logo`} width={220} height={80} className="h-auto w-full max-w-[220px]" />
          </a>
          <div className="min-w-0">
            <p className="text-label font-semibold uppercase tracking-wide text-primary">Development partner</p>
            <h2 className="mt-2 text-page font-semibold tracking-tight text-foreground">{SYNENTRIX.name}</h2>
            <p className="mt-2 text-erp text-muted-foreground">{SYNENTRIX.tagline}</p>
            <p className="mt-3 max-w-3xl text-erp text-foreground">{SYNENTRIX.about}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild><GuardedLink href="/help/manual">User manual</GuardedLink></Button>
              <Button asChild variant="secondary"><a href={SYNENTRIX.website} target="_blank" rel="noopener noreferrer">Visit website</a></Button>
              <Button asChild variant="secondary"><a href={`mailto:${SYNENTRIX.email}`}>Email support</a></Button>
              <Button asChild variant="secondary"><a href={`tel:${SYNENTRIX.phoneTel}`}>Call us</a></Button>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ContactCard href={`tel:${SYNENTRIX.phoneTel}`} icon={Phone} label="Phone" value={SYNENTRIX.phoneDisplay} />
          <ContactCard href={`mailto:${SYNENTRIX.email}`} icon={Mail} label="Email" value={SYNENTRIX.email} />
          <ContactCard icon={Clock} label="Working hours" value={SYNENTRIX.hours} />
          <ContactCard href={SYNENTRIX.website} icon={Globe} label="Website" value="synentrixtechnologies.com" />
        </div>

        <section className="flex gap-4 rounded-lg border border-border bg-card p-5 shadow-soft">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><MapPin /></span>
          <div>
            <strong className="text-erp font-semibold text-foreground">Office address</strong>
            <p className="mt-1 text-erp text-muted-foreground">{SYNENTRIX.address}</p>
          </div>
        </section>

        <p className="text-erp text-muted-foreground">Form and validation messages appear on screen so you can correct inputs. Unexpected system failures are logged for the development team — then you will see a message to connect with them.</p>

        <FormSection title="Our services">
          <p className="text-label font-semibold uppercase tracking-wide text-primary">Need more IT work later?</p>
          <p className="mt-2 max-w-3xl text-erp text-muted-foreground">Beyond this Clothin ERP, Synentrix can help with software, integrations, cloud, and ongoing IT support — enhancements, new modules, or a new product.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.title} className="rounded-lg border border-border bg-background p-4">
                <strong className="block text-erp font-semibold text-foreground">{service.title}</strong>
                <span className="mt-1 block text-erp text-muted-foreground">{service.blurb}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild><a href={SYNENTRIX.website} target="_blank" rel="noopener noreferrer">Explore all services</a></Button>
            <Button asChild variant="secondary"><a href={`tel:${SYNENTRIX.phoneTel}`}>Request a quote · {SYNENTRIX.phoneDisplay}</a></Button>
          </div>
        </FormSection>
      </div>
    </div>
  );
}
