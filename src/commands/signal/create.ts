import { Flags } from '@oclif/core';
import {
  SIGNAL_TYPE,
  TCreateSignalParams,
  TSignalJobFilter,
  TSignalJobPreferences,
  TSignalPostSearchFilter,
  TSignalType,
} from '@linkedapi/node';

import { BaseCommand } from '@base-command';
import { EXIT_CODE } from '@core/errors/exit-codes';
import { formatOutput } from '@core/output/formatter';
import { parsePostSearchActorFilter } from '@utils/post-search-actor-filter';
import { splitListFlag } from '@utils/split-list-flag';

export default class SignalCreate extends BaseCommand {
  static override description = `Create a signal: the account checks one thing on LinkedIn on a schedule and records every new item as an event, read with 'signal events'.

Target flags by type: network and profileViewers take none; personPosts takes --person-url; companyPosts takes --company-url; postSearch takes --term (1 to 3) and optional filter flags; postEngagement takes --post-url or --my-posts; listAlerts takes --list-id; jobSearch takes one --term, --location and the classic filter flags or the --pref-* flags of 'jobs search' (not both), without date posted, and needs at least --term, a filter flag or a --pref-* flag.

listAlerts watches one of the account's own Sales Navigator lists and reports the alerts Sales Navigator raises about its members, with each lead's or account's urn and hashedUrl as 'navigator lists leads' and 'navigator lists accounts' return them. It needs an active Sales Navigator subscription; very large lists are not supported yet.

jobSearch reports each new job matching the search as 'jobs search' returns it, with isReposted and previousReport; a job LinkedIn re-publishes is reported again with isReposted true. It stops with criteriaNotSupported when the account's version of the jobs search cannot apply the criteria or LinkedIn does not accept the location.

What checks spend: network, profileViewers and listAlerts spend nothing from account limits. postSearch spends 1 of stSearchQueries per check (30 to 60 of the default 300 a month per signal), so put the wordings of one topic into one signal. personPosts and companyPosts open the profile or company page once on the first check, then spend a few stSearchQueries a day for the whole account and occasional visits. postEngagement spends nothing apart from occasional visits. jobSearch is checked once a day; each check spends 1 of stSearchQueries and reads up to about 100 results. Events from one check share a detectedAt; when one check reports close to a hundred jobs, narrow the criteria.

Creating a signal that already exists on the account returns it instead of a second one.

See https://linkedapi.io/docs/managing-signals/ for details.`;

  static override flags = {
    ...BaseCommand.baseFlags,
    type: Flags.string({
      description: 'What to watch',
      options: Object.values(SIGNAL_TYPE),
      required: true,
    }),
    label: Flags.string({
      description:
        'Your own identifier, up to 64 characters, returned with the signal and its events',
    }),
    'person-url': Flags.string({
      description: 'personPosts: LinkedIn profile URL of the person',
    }),
    'company-url': Flags.string({
      description: 'companyPosts: LinkedIn company page URL',
    }),
    'post-url': Flags.string({
      description: 'postEngagement: URL of the post whose new comments and reactions to report',
    }),
    'my-posts': Flags.boolean({
      description: "postEngagement: watch comments and reactions on the account's own posts",
      default: false,
    }),
    'list-id': Flags.string({
      description:
        "listAlerts: ID of one of the account's own Sales Navigator lists, as 'navigator lists' returns it",
    }),
    term: Flags.string({
      description:
        'postSearch: phrase to search as an exact phrase, up to 50 characters; repeat for up to 3 phrases, a post containing any of them is reported. jobSearch: one keyword or phrase',
      multiple: true,
    }),
    location: Flags.string({
      description: 'jobSearch: location of the jobs',
    }),
    'content-type': Flags.string({
      description: 'postSearch filter by content type',
      options: ['videos', 'images', 'jobPosts', 'liveVideos', 'documents'],
    }),
    'posted-by': Flags.string({
      description:
        'postSearch filter by author relationship (comma-separated: me, firstConnections, peopleYouFollow)',
    }),
    'mentioning-members': Flags.string({
      description:
        'postSearch filter by people the post mentions (comma-separated, or a JSON array if a value contains a comma, of name or name:identifier, where the identifier is a member URN or profile URL)',
    }),
    'mentioning-companies': Flags.string({
      description:
        'postSearch filter by companies the post mentions (comma-separated, or a JSON array if a value contains a comma, of name or name:identifier, where the identifier is an organization URN or company URL)',
    }),
    'author-companies': Flags.string({
      description:
        'postSearch filter by companies the author works at (comma-separated, or a JSON array if a value contains a comma, of name or name:identifier, where the identifier is an organization URN or company URL)',
    }),
    'author-industries': Flags.string({
      description:
        'postSearch filter by industries the author works in (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'experience-levels': Flags.string({
      description:
        'jobSearch filter by experience levels (comma-separated: internship, entryLevel, associate, midSeniorLevel, director, executive)',
    }),
    'employment-types': Flags.string({
      description:
        'jobSearch filter by employment types (comma-separated: fullTime, partTime, contract, temporary, volunteer, internship, other)',
    }),
    'workplace-types': Flags.string({
      description: 'jobSearch filter by workplace types (comma-separated: onSite, remote, hybrid)',
    }),
    companies: Flags.string({
      description:
        'jobSearch filter by company names (comma-separated, or a JSON array if a value contains a comma)',
    }),
    industries: Flags.string({
      description:
        'jobSearch filter by industries (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'job-functions': Flags.string({
      description:
        'jobSearch filter by job functions (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'easy-apply': Flags.boolean({
      description: 'jobSearch filter: only jobs with Easy Apply',
      default: false,
    }),
    'has-verifications': Flags.boolean({
      description: 'jobSearch filter: only jobs with verification signals',
      default: false,
    }),
    'under-10-applicants': Flags.boolean({
      description: 'jobSearch filter: only jobs with fewer than 10 applicants',
      default: false,
    }),
    'in-your-network': Flags.boolean({
      description: 'jobSearch filter: only jobs from your network',
      default: false,
    }),
    'fair-chance-employer': Flags.boolean({
      description: 'jobSearch filter: only fair chance employer jobs',
      default: false,
    }),
    'pref-experience-levels': Flags.string({
      description:
        'jobSearch, AI-powered search: experience levels (comma-separated: entryLevel, senior, manager, director, executive)',
    }),
    'pref-employment-types': Flags.string({
      description:
        'jobSearch, AI-powered search: employment types (comma-separated: fullTime, partTime, contract, internship, volunteer)',
    }),
    'pref-companies': Flags.string({
      description:
        'jobSearch, AI-powered search: company names (comma-separated, or a JSON array if a value contains a comma)',
    }),
    'pref-remote': Flags.boolean({
      description: 'jobSearch, AI-powered search: only remote jobs',
      default: false,
    }),
    'pref-easy-apply': Flags.boolean({
      description: 'jobSearch, AI-powered search: only jobs with Easy Apply',
      default: false,
    }),
    'pref-under-10-applicants': Flags.boolean({
      description: 'jobSearch, AI-powered search: only jobs with fewer than 10 applicants',
      default: false,
    }),
    'pref-in-your-network': Flags.boolean({
      description: 'jobSearch, AI-powered search: only jobs from your network',
      default: false,
    }),
    'pref-keywords': Flags.string({
      description:
        'jobSearch, AI-powered search: skills, technologies or topics (comma-separated, or a JSON array if a value contains a comma), such as AWS or Fintech',
    }),
  };

  static override examples = [
    '<%= config.bin %> signal create --type network --json',
    '<%= config.bin %> signal create --type personPosts --person-url https://www.linkedin.com/in/john-doe --label lead-1042 --json',
    '<%= config.bin %> signal create --type postSearch --term "user onboarding" --term "time to value" --author-industries "Software Development" --json',
    '<%= config.bin %> signal create --type postEngagement --my-posts --json',
    '<%= config.bin %> signal create --type listAlerts --list-id 1234567890123456789 --json',
    '<%= config.bin %> signal create --type jobSearch --term "backend engineer" --location "United States" --workplace-types remote --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(SignalCreate);

    const filter: TSignalPostSearchFilter = {};
    if (flags['content-type']) {
      filter.contentType = flags['content-type'] as TSignalPostSearchFilter['contentType'];
    }
    if (flags['posted-by']) {
      filter.postedBy = splitListFlag(flags['posted-by']) as TSignalPostSearchFilter['postedBy'];
    }
    if (flags['mentioning-members']) {
      filter.mentioningMembers = parsePostSearchActorFilter({
        value: flags['mentioning-members'],
        actorKind: 'member',
      });
    }
    if (flags['mentioning-companies']) {
      filter.mentioningCompanies = parsePostSearchActorFilter({
        value: flags['mentioning-companies'],
        actorKind: 'company',
      });
    }
    if (flags['author-companies']) {
      filter.authorCompanies = parsePostSearchActorFilter({
        value: flags['author-companies'],
        actorKind: 'company',
      });
    }
    if (flags['author-industries']) {
      filter.authorIndustries = splitListFlag(flags['author-industries']);
    }

    const jobFilter: TSignalJobFilter = {};
    if (flags['experience-levels']) {
      jobFilter.experienceLevels = splitListFlag(
        flags['experience-levels'],
      ) as TSignalJobFilter['experienceLevels'];
    }
    if (flags['employment-types']) {
      jobFilter.employmentTypes = splitListFlag(
        flags['employment-types'],
      ) as TSignalJobFilter['employmentTypes'];
    }
    if (flags['workplace-types']) {
      jobFilter.workplaceTypes = splitListFlag(
        flags['workplace-types'],
      ) as TSignalJobFilter['workplaceTypes'];
    }
    if (flags.companies) jobFilter.companies = splitListFlag(flags.companies);
    if (flags.industries) jobFilter.industries = splitListFlag(flags.industries);
    if (flags['job-functions']) jobFilter.jobFunctions = splitListFlag(flags['job-functions']);
    if (flags['easy-apply']) jobFilter.easyApply = true;
    if (flags['has-verifications']) jobFilter.hasVerifications = true;
    if (flags['under-10-applicants']) jobFilter.under10Applicants = true;
    if (flags['in-your-network']) jobFilter.inYourNetwork = true;
    if (flags['fair-chance-employer']) jobFilter.fairChanceEmployer = true;

    const preferences: TSignalJobPreferences = {};
    if (flags['pref-experience-levels']) {
      preferences.experienceLevels = splitListFlag(
        flags['pref-experience-levels'],
      ) as TSignalJobPreferences['experienceLevels'];
    }
    if (flags['pref-employment-types']) {
      preferences.employmentTypes = splitListFlag(
        flags['pref-employment-types'],
      ) as TSignalJobPreferences['employmentTypes'];
    }
    if (flags['pref-companies']) preferences.companies = splitListFlag(flags['pref-companies']);
    if (flags['pref-remote']) preferences.remote = true;
    if (flags['pref-easy-apply']) preferences.easyApply = true;
    if (flags['pref-under-10-applicants']) preferences.under10Applicants = true;
    if (flags['pref-in-your-network']) preferences.inYourNetwork = true;
    if (flags['pref-keywords']) preferences.keywords = splitListFlag(flags['pref-keywords']);

    const isJobSearch = flags.type === SIGNAL_TYPE.jobSearch;
    if (isJobSearch && (flags.term?.length ?? 0) > 1) {
      this.error('jobSearch takes one --term.', { exit: EXIT_CODE.VALIDATION });
    }
    if (Object.keys(jobFilter).length > 0 && Object.keys(preferences).length > 0) {
      this.error(
        'The --pref-* flags target the AI-powered LinkedIn jobs search and cannot be combined with the classic filter flags.',
        { exit: EXIT_CODE.VALIDATION },
      );
    }

    const combinedFilter = { ...filter, ...jobFilter };

    // The flags are flat; the API answers a field that does not belong to the type with
    // invalidRequestPayload naming it.
    const params = {
      type: flags.type as TSignalType,
      label: flags.label,
      personUrl: flags['person-url'],
      companyUrl: flags['company-url'],
      postUrl: flags['post-url'],
      myPosts: flags['my-posts'] ? (true as const) : undefined,
      term: isJobSearch ? flags.term?.[0] : flags.term,
      location: flags.location,
      filter: Object.keys(combinedFilter).length > 0 ? combinedFilter : undefined,
      preferences: Object.keys(preferences).length > 0 ? preferences : undefined,
      listId: flags['list-id'],
    };

    const client = await this.buildAuthenticatedClient();

    try {
      if (!flags.quiet) {
        process.stderr.write('Creating signal...\n');
      }

      const result = await client.createSignal(params as TCreateSignalParams);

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
