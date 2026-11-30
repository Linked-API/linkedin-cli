import { Args, Flags } from '@oclif/core';

import { BaseCommand } from '@base-command';
import { EXIT_CODE } from '@core/errors/exit-codes';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';

export default class PersonEmail extends BaseCommand {
  static override readonly description =
    "Find a person's email address by their LinkedIn profile URL: from their Contact info (free, the default), from an email-finding provider, or both. A provider lookup uses 1 enrichment credit only when the provider finds an address; buy credits at https://app.linkedapi.io/enrichment. Returns emails (address, source, type, and status on provider entries) and providerStatus." as const;

  static override readonly args = {
    url: Args.string({
      description: 'LinkedIn profile URL',
      required: true,
    }),
  };

  static override readonly flags = {
    ...BaseCommand.baseFlags,
    source: Flags.string({
      description:
        'Where to look: contactInfo (free), provider, contactInfoThenProvider (provider only when Contact info has no email) or all',
      options: ['contactInfo', 'provider', 'contactInfoThenProvider', 'all'],
    }),
    'require-work-email': Flags.boolean({
      description:
        'With contactInfoThenProvider: also call the provider when Contact info has only a personal or unknown address',
      default: false,
    }),
  };

  static override readonly examples = [
    '<%= config.bin %> person email https://www.linkedin.com/in/john-doe',
    '<%= config.bin %> person email https://www.linkedin.com/in/john-doe --source contactInfoThenProvider --require-work-email --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PersonEmail);

    if (flags['require-work-email'] && flags.source !== 'contactInfoThenProvider') {
      this.error('--require-work-email works only with --source contactInfoThenProvider', {
        exit: EXIT_CODE.VALIDATION,
      });
    }

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runWorkflow(
        client.findPersonEmail,
        {
          personUrl: args.url,
          ...(flags.source === undefined
            ? {}
            : {
                source: flags.source as
                  | 'contactInfo'
                  | 'provider'
                  | 'contactInfoThenProvider'
                  | 'all',
              }),
          ...(flags['require-work-email'] ? { requireWorkEmail: true } : {}),
        },
        { isQuiet: flags.quiet },
      );

      formatOutput({
        data: result.data,
        errors: result.errors,
        isJson: flags.json,
        fields: flags.fields,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
