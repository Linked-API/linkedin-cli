import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class ProfileUpdateAbout extends BaseCommand {
  static override description =
    'Replace the About section of your own LinkedIn profile. LinkedIn saves the About text together with the skills listed in the About section, so those skills are submitted again, unchanged.';

  static override args = {
    text: Args.string({
      description: 'New About text, up to 2,600 characters',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  static override examples = [
    '<%= config.bin %> profile update-about "I help B2B teams turn LinkedIn conversations into pipeline."',
    '<%= config.bin %> profile update-about "I help B2B teams turn LinkedIn conversations into pipeline." --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(ProfileUpdateAbout);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runWorkflow(
        client.updateProfileAbout,
        { about: args.text },
        { isQuiet: flags.quiet },
      );

      formatOutput({
        data: result.data,
        fields: flags.fields,
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
