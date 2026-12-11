import type { FormEmbedBlock, FormProvider } from '@marketing-blocks/content';
import type { BlockProps } from '../../components.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';

const providerNames: Record<FormProvider, string> = {
  hubspot: 'HubSpot',
  marketo: 'Marketo',
  custom: 'Custom',
};

/**
 * Placeholder for a marketing form. It marks where the form mounts and which
 * one, through `data-form-provider` and `data-form-id`. Loading the provider
 * script (after cookie consent) comes later.
 */
export function FormEmbed({ block }: BlockProps<FormEmbedBlock>) {
  const id = headingId(block.key);
  const provider = providerNames[block.provider];

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined} width="narrow">
      <SectionHeader id={id} heading={block.heading} intro={block.intro} />
      <div
        data-form-provider={block.provider}
        data-form-id={block.formId}
        className="rounded-2xl border-2 border-muted border-dashed bg-band p-10 text-center"
      >
        <p className="font-heading font-semibold text-heading">{provider} form</p>
        <p className="mt-2 text-muted">
          Form <code className="rounded bg-white px-1.5 py-0.5 text-ink">{block.formId}</code> will
          load here.
        </p>
      </div>
    </Section>
  );
}
