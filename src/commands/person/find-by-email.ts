import { Args } from '@oclif/core';

import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';

export default class PersonFindByEmail extends BaseCommand {
  static override readonly description =
    'Find the LinkedIn profile of the person behind an email address. Uses 10 enrichment credits only when a profile is found; a lookup that finds nothing is free. Buy credits at https://app.linkedapi.io/enrichment. Returns personUrl (null unless found) and providerStatus. Opens no LinkedIn page.' as const;

  static override readonly args = {
    email: Args.string({
      description: 'Email address to look up; professional addresses work best',
      required: true,
    }),
  };

  static override readonly flags = {
    ...BaseCommand.baseFlags,
  };

  static override readonly examples = [
    '<%= config.bin %> person find-by-email jane.doe@acme.com',
    '<%= config.bin %> person find-by-email jane.doe@acme.com --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PersonFindByEmail);
    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runWorkflow(
        client.findPersonByEmail,
        { email: args.email },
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
