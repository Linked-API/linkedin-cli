import { Args, Flags } from '@oclif/core';

import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import { splitListFlag } from '@utils/split-list-flag';

export default class CompanyFetch extends BaseCommand {
  static override description = 'Fetch a LinkedIn company profile';

  static override args = {
    url: Args.string({
      description: 'LinkedIn company URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
    employees: Flags.boolean({
      description: 'Include employee data',
      default: false,
    }),
    dms: Flags.boolean({
      description: 'Include decision makers',
      default: false,
    }),
    posts: Flags.boolean({
      description: 'Include company posts',
      default: false,
    }),
    jobs: Flags.boolean({
      description: 'Include company jobs',
      default: false,
    }),
    'employees-limit': Flags.integer({
      description: 'Max employees to retrieve',
    }),
    'employees-first-name': Flags.string({
      description: 'Filter employees by first name',
    }),
    'employees-last-name': Flags.string({
      description: 'Filter employees by last name',
    }),
    'employees-position': Flags.string({
      description: 'Filter employees by position',
    }),
    'employees-locations': Flags.string({
      description:
        'Filter employees by locations (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'employees-industries': Flags.string({
      description:
        'Filter employees by industries (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'employees-schools': Flags.string({
      description:
        'Filter employees by schools (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'employees-connection-degrees': Flags.string({
      description: 'Filter employees by your connection degree (comma-separated: 1st,2nd,3rd+)',
    }),
    'dms-limit': Flags.integer({
      description: 'Max decision makers to retrieve',
    }),
    'posts-limit': Flags.integer({
      description: 'Max posts to retrieve',
    }),
    'posts-since': Flags.string({
      description: 'Retrieve posts since ISO timestamp',
    }),
    'jobs-limit': Flags.integer({
      description: 'Max jobs to retrieve, up to 100 (default 25)',
    }),
    'jobs-location': Flags.string({
      description: 'Location of the jobs (default United States)',
    }),
    'jobs-include-subsidiaries': Flags.boolean({
      description:
        "Include jobs of the companies LinkedIn groups with this one; read each job's companyName",
      default: false,
    }),
    'jobs-date-posted': Flags.string({
      description: 'Only jobs posted within this time',
      options: ['anyTime', 'past24Hours', 'pastWeek', 'pastMonth'],
    }),
  };

  static override examples = [
    '<%= config.bin %> company fetch https://www.linkedin.com/company/microsoft',
    '<%= config.bin %> company fetch https://www.linkedin.com/company/google --employees --dms --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(CompanyFetch);

    const client = await this.buildAuthenticatedClient();

    const params: Record<string, unknown> = {
      companyUrl: args.url,
    };

    if (flags.employees) params.retrieveEmployees = true;
    if (flags.dms) params.retrieveDMs = true;
    if (flags.posts) params.retrievePosts = true;
    if (flags.jobs) params.retrieveJobs = true;

    if (flags.employees) {
      const config: Record<string, unknown> = {};
      if (flags['employees-limit']) config.limit = flags['employees-limit'];

      const filter: Record<string, unknown> = {};
      if (flags['employees-first-name']) filter.firstName = flags['employees-first-name'];
      if (flags['employees-last-name']) filter.lastName = flags['employees-last-name'];
      if (flags['employees-position']) filter.position = flags['employees-position'];
      if (flags['employees-locations'])
        filter.locations = splitListFlag(flags['employees-locations']);
      if (flags['employees-industries'])
        filter.industries = splitListFlag(flags['employees-industries']);
      if (flags['employees-schools']) filter.schools = splitListFlag(flags['employees-schools']);
      if (flags['employees-connection-degrees'])
        filter.connectionDegrees = splitListFlag(flags['employees-connection-degrees']);

      if (Object.keys(filter).length > 0) config.filter = filter;
      if (Object.keys(config).length > 0) params.employeesRetrievalConfig = config;
    }

    if (flags.dms && flags['dms-limit']) {
      params.dmsRetrievalConfig = {
        limit: flags['dms-limit'],
      };
    }

    if (flags.posts && (flags['posts-limit'] || flags['posts-since'])) {
      const config: Record<string, unknown> = {};
      if (flags['posts-limit']) config.limit = flags['posts-limit'];
      if (flags['posts-since']) config.since = flags['posts-since'];
      params.postsRetrievalConfig = config;
    }

    if (flags.jobs) {
      const config: Record<string, unknown> = {};
      if (flags['jobs-limit']) config.limit = flags['jobs-limit'];
      if (flags['jobs-location']) config.location = flags['jobs-location'];
      if (flags['jobs-include-subsidiaries']) config.includeSubsidiaries = true;
      if (flags['jobs-date-posted']) config.datePosted = flags['jobs-date-posted'];
      if (Object.keys(config).length > 0) params.jobsRetrievalConfig = config;
    }

    try {
      const result = await runWorkflow(client.fetchCompany, params, {
        isQuiet: flags.quiet,
      });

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
