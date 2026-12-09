import { BaseCommand } from '@base-command';
import { EXIT_CODE } from '@core/errors/exit-codes';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import { Flags } from '@oclif/core';

export default class ProfileUpdateIntro extends BaseCommand {
  static override description =
    'Change the first name, last name, additional name or headline on your own LinkedIn profile. What you pass changes; what you leave out keeps its current value. LinkedIn saves the intro as one form, so the intro fields you do not change are submitted again with the values they hold. Industry, location and website cannot be changed here.';

  static override flags = {
    ...BaseCommand.baseFlags,
    'first-name': Flags.string({
      description: 'New first name, up to 50 characters',
    }),
    'last-name': Flags.string({
      description: 'New last name, up to 50 characters',
    }),
    'additional-name': Flags.string({
      description: 'New additional name, up to 50 characters; an empty string removes it',
    }),
    headline: Flags.string({
      description: 'New headline, up to 220 characters',
    }),
  };

  static override examples = [
    '<%= config.bin %> profile update-intro --headline "Head of Growth at Example Company"',
    '<%= config.bin %> profile update-intro --first-name Jane --last-name Smith --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(ProfileUpdateIntro);

    const params = {
      firstName: flags['first-name'],
      lastName: flags['last-name'],
      additionalName: flags['additional-name'],
      headline: flags.headline,
    };

    if (Object.values(params).every((value) => value === undefined)) {
      this.error(
        'Provide at least one of --first-name, --last-name, --additional-name or --headline.',
        { exit: EXIT_CODE.VALIDATION },
      );
    }

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runWorkflow(client.updateProfileIntro, params, {
        isQuiet: flags.quiet,
      });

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
